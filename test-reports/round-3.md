# 测试报告 - 第 3 轮（修复复核）

- 日期：2026-12-26
- 范围：第 2 轮遗留问题修复情况复核
- 结论：第 2 轮 5 项中等优先级问题中 3 项已修复、1 项部分修复、1 项未修复；另发现列表页码状态不同步的新问题
- 当前状态：`tsc --noEmit` 通过，`pnpm test` 3 个文件 18 项全部通过

---

## 1. 第 2 轮问题复核

| 第 2 轮问题 | 状态 | 说明 |
| --- | --- | --- |
| 提交请求失败时 loading 不恢复 | 部分修复 | 已改为 `try/catch`，loading 可恢复；但 `catch` 中没有任何错误提示，请求失败（非校验错误）时用户无反馈。成功判断改为 `result.code === 0`，需确认后端成功码是否为 `0` |
| 列表提交查询未重置页码 | 部分修复 | 请求层已改为 `current: current \|\| 1`，表单提交会查第 1 页；但未同步更新 `pageData.current`，分页器仍显示原页码（见 2.2） |
| 列表搜索透传 `rangeTime`（dayjs 数组） | **未修复** | `getTankPage` 入参仍为 `{ ...payload, current, size, searchStartTime, searchEndTime }`，`payload.rangeTime` 仍会随请求发送 |
| 弹窗再次打开未清空搜索条件 | 已修复 | `initTableState` 改为先调用 `onResetSearch()`，重置条件后再加载并匹配 `rowIds` |
| 列表 `rangeTime` 初始值 `['', '']` 与 RangePicker 不匹配 | 已修复 | `SEARCH_INIT_FORM_DATA.rangeTime` 已改为 `undefined` |
| `formatStepList` 死代码 | 已修复 | 已删除 `if (!Array.isArray(stepList))` |

---

## 2. 仍存在的问题 / 新发现

### 2.1 中等

1. **列表搜索仍透传 `rangeTime`**
   - 位置：`app/routes/list/index.tsx` `onSearch` 中 `getTankPage({ ...payload, current, size, searchStartTime, searchEndTime })`
   - 现象：用户选择时间范围后，`payload.rangeTime`（`dayjs[]`）仍会被展开进请求参数，与 `searchStartTime/searchEndTime` 重复，且序列化格式不可控。
   - 建议：`const { rangeTime, ...rest } = payload;` 后只传 `rest` 及格式化后的时间字段。

2. **列表表单查询时页码状态未同步（新发现）**
   - 位置：`app/routes/list/index.tsx` `<Form onFinish={onSearch}>`、`onSearch`
   - 现象：在第 3 页点击“查询”时，请求按 `current = 1` 返回第 1 页数据，但 `pageData.current` 仍为 3，Pagination 高亮仍停在第 3 页，状态不一致；后续翻页也可能出现跳页。
   - 建议：表单提交统一走一个处理函数：先把 `pageData.current` 重置为 1，再调用 `onSearch(payload, 1, pageData.pageSize)`；或在 `onSearch` 内同步 `setPageData(d -> { d.current = 1 })`。

3. **提交失败无错误提示**
   - 位置：`app/routes/edit/index.tsx` `onSubmit` 的 `catch`
   - 现象：网络错误、接口异常等进入 `catch` 后只 `setLoading(false)`，没有 `message.error`，用户不知道提交失败。
   - 建议：`catch` 中提示错误信息（注意区分表单校验失败与请求失败，校验失败交给 Form 展示即可）。

### 2.2 待确认 / 较低

4. **成功码约定与类型不一致**
   - `app/api/types.ts` 中 `ResponseDto.code` 已改为 `number`，但 `ResponsePageDto.code` 仍为 `string`；需统一。
   - `onSubmit` 以 `result.code === 0` 判断成功，需确认后端成功码确实是数字 `0`（不少接口使用 `200`），否则会出现“保存成功但提示失败”。

5. 弹窗搜索后 `selectedRows` 仍可能包含当前列表不可见的行；点击弹窗内“重置”只重置搜索条件，不清空已选项。
6. 弹窗 `useEffect` 仅依赖 `[props.show]`，缺少 `extra`、`initTableState` 依赖。
7. 请求层仍未统一处理业务错误 `code`，登录等接口失败无提示。
8. 重新申请仅“检查表名称”列可编辑，其他列仍按 `stepId` 展示为文本，需确认是否符合需求。

---

## 3. 后续计划

- 修复 2.1 第 1、2、3 项后补充对应单测（列表请求参数转换、页码同步），输出第 4 轮报告。
- 组件交互测试（弹窗回显选中、确定校验回填）仍待引入 `@testing-library/react` + `jsdom`。
