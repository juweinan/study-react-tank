# 测试报告 - 第 2 轮（修复复核）

- 日期：2026-12-26
- 范围：第 1 轮问题修复情况复核 + 新改动代码复查
- 结论：第 1 轮未实现项及主要 bug 已修复；复核中发现并修复 3 处会导致 `tsc`/单测失败的回归问题；仍遗留若干中低优先级问题（见第 4 节）
- 当前状态：`tsc --noEmit` 通过，`pnpm test` 3 个文件 18 项全部通过

---

## 1. 需求澄清（不再作为问题）

- `isAllowRemove`：属于“配置步骤数据”阶段使用的字段，本页面不涉及，不视为问题，已从第 1 轮报告移除。
- “保存预约”：原需求即需要校验必填，与“提交预约”的区别仅在于调用接口不同（保存不进流程、提交进入流程），第 1 轮“保存被强制校验”的问题作废。

## 2. 第 1 轮问题修复复核

| 第 1 轮问题 | 状态 | 说明 |
| --- | --- | --- |
| 弹窗查询/重置未实现 | 已修复 | 新增 `onSearch`、`onResetSearch`，查询/重置会按条件重新请求 |
| 列表页重置未实现 | 已修复 | 新增 `onReset`，重置表单并回到第一页或直接按初始条件查询 |
| 列表搜索时间未格式化 | 已修复 | 提交时格式化为 `searchStartTime` / `searchEndTime`（仍有小问题见第 4 节） |
| 弹窗标题写死 | 已修复 | 按 `trainType` 动态显示“警示教育 / 承包商培训学习” |
| 新增页无标题 | 已修复 | `pageTypeWithTitle` 增加 `create: '新增'` |
| 重新申请数据处理位置错误 | 已修复 | `cbsWorkTrainList = []`、`detailData = result.data` 已移出 `forEach` |
| 列表页首次重复请求 | 已修复 | `useEffect` 依赖改为 `[pageData.current, pageData.pageSize]` |
| 表格 `dataSource` 为空 / 缺 `rowKey` | 已修复 | `dataSource` 使用 `?? []`；编辑页与列表页均补 `rowKey` |
| 弹窗首次多余请求 | 已修复 | 挂载时只加载作业类型字典，不再请求列表 |
| `sourceFileName` 可选链、未使用导入、缺分号、`console.log`、`useInitStepList` 命名 | 已修复 | 均已处理，`useInitStepList` 已改名为 `formatStepList` |
| 详情页施工单位附件上传字段 | 已修复 | 改为展示 `otherFilesName`，不再误用 `cbsWorkTrainList` |

## 3. 复核中发现并已修复的回归问题

1. **单测与 `tsc` 失败（函数改名未同步测试）**
   - `hook.ts` 中 `useInitStepList` 改名为 `formatStepList`，但 `app/routes/edit/__tests__/hook.test.ts` 仍引用旧名称，导致 `tsc` 报错、4 个单测失败。
   - 已更新测试引用，18 项用例恢复通过。

2. **编辑页表格 `rowKey` 类型错误**
   - `index.tsx` 中 `rowKey={(record, index) => record.stepId ?? record.id ?? record._id ?? index}`，antd 的 `GetRowKey` 要求返回 `Key`，`index` 可能为 `undefined`，`tsc` 报错。
   - 已改为 `record.stepId ?? record._id ?? index ?? 0`。

3. **`otherFilesName` 重新引入 `any[]`**
   - `types.ts` 中 `otherFilesName: any[] | null`，详情页实际读取 `item.original`。
   - 已改为 `SourceFileDto[] | null`（与 `original` 字段匹配），请确认后端返回结构确为文件对象数组。

## 4. 仍存在的问题 / 建议

### 4.1 中等

1. **提交请求失败时按钮 loading 不会恢复、无错误提示**
   - 位置：`app/routes/edit/index.tsx` `onSubmit`
   - 现象：`setLoading(true)` 后 `await requestApi(payload)` 若抛错会直接跳出，`setLoading(false)` 不会执行，按钮一直 loading；同时没有失败提示。`validateFields()` 校验失败也会产生未捕获的 Promise rejection。
   - 建议：使用 `try / catch / finally`，`finally` 中 `setLoading(false)`，失败时 `message.error`；或将 `validateFields` 放在 `try` 中处理。

2. **列表页提交查询未重置页码**
   - 位置：`app/routes/list/index.tsx` `onSearch` / `<Form onFinish={onSearch}>`
   - 现象：在第 2 页及以后提交查询仍使用当前 `pageData.current`，搜索结果可能为空。
   - 建议：表单提交查询时把 `current` 重置为 1 再发起请求（重置按钮已处理，但普通“查询”未处理）。

3. **列表搜索仍透传 `rangeTime`（dayjs 数组）**
   - 位置：`app/routes/list/index.tsx` `getTankPage({ ...payload, current, size, searchStartTime, searchEndTime })`
   - 现象：`payload` 中的 `rangeTime` 未剔除，会把 dayjs 数组一起序列化进请求参数，与 `searchStartTime/searchEndTime` 重复且格式不可控。
   - 建议：解构剔除：`const { rangeTime, ...rest } = payload;` 只传格式化后的开始/结束时间。

4. **弹窗再次打开时未清空上次搜索条件**
   - 位置：`app/routes/edit/modal.tsx` `useEffect([props.show])`
   - 现象：`searchPayload` 保留上次搜索条件；若上次条件把本次需要回显的 `rowIds` 对应行过滤掉，`initTableState` 自动选中会失败，界面也仍显示旧条件。
   - 建议：`props.show` 变为 `true` 时重置 `searchPayload` 后用无条件/初始条件加载并匹配 `rowIds`；或回显匹配时单独请求全量。

5. **列表重置初始值 `rangeTime: ['', '']` 与 RangePicker 不匹配**
   - 位置：`app/routes/list/index.tsx` `SEARCH_INIT_FORM_DATA`
   - 现象：`initialValues` 把字符串数组传给需要 `dayjs` 值的 RangePicker，`resetFields()` 后同样会回填 `['', '']`，可能显示异常或控制台报错。
   - 建议：`rangeTime: undefined`（或 `[undefined, undefined]`），重置后清除即可。

### 4.2 较低 / 待确认

6. 弹窗搜索后 `selectedRows` 仍保留当前列表之外已选中的行，点确定会带回不可见行，需确认是否符合预期。
7. `onResetSearch` 中 `keyword: ''` 与初始状态 `{}`（undefined）不一致，且重置不清理已选行；若预期重置包含取消勾选，需要同步清空 `selectedRowKeys/selectedRows`。
8. 弹窗 `useEffect` 仅依赖 `[props.show]`，缺少对 `extra`/`initTableState` 的依赖（目前交互下不会在打开状态切换 `extra`，属于潜在问题）。
9. 列表/编辑页接口失败目前无统一错误提示（请求拦截器未校验业务 `code`，列表 `catch` 无 `message.error`，编辑页切换作业方式无 loading/错误处理）。
10. 重新申请仅让“检查表名称”列可编辑（`isEditable`），其他列仍按 `stepId` 判断显示为文本；如需求要求其他列可编辑需同步调整 `table.columns.tsx`。
11. `formatStepList` 中 `if (!Array.isArray(stepList)) return []` 为死代码（`formatterWorkStepList` 始终返回数组），可清理，不影响功能。

---

## 5. 后续计划

- 修复第 4.1 节问题后补充对应单测（如列表查询参数转换、弹窗重置状态）并输出第 3 轮报告。
- 组件交互测试（弹窗回显选中、确定校验回填）仍待引入 `@testing-library/react` + `jsdom`。
