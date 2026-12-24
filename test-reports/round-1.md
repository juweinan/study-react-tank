# 测试报告 - 第 1 轮

- 日期：2026-12-23
- 范围：储罐作业模块（登录、列表、新增/编辑/详情/重新申请、培训选择弹窗）
- 说明：上传附件功能确认暂不实现，不在本轮范围内
- 结论：核心流程可运行，纯逻辑单元测试 18 项全部通过；发现 5 个较严重问题、若干待确认项，详见下文

---

## 1. 本轮完成的工作

### 1.1 接入单元测试框架

- 安装 `vitest` 为 devDependency
- 新增 `vitest.config.ts`：配置 `@`、`~` 路径别名，使用 node 测试环境，匹配 `app/**/*.{test,spec}.{ts,tsx}`
- `package.json` 新增脚本：
  - `pnpm test`：`vitest run`
  - `pnpm test:watch`：`vitest`

### 1.2 新增测试用例

| 测试文件 | 覆盖内容 | 用例数 |
| --- | --- | --- |
| `app/routes/edit/__tests__/hook.test.ts` | `formatterWorkStepList` 字段转换、`ticketTypes` 去重、`workTrainList` 映射；`useInitStepList` 的 `sort` 排序、`phaseType` 顺序、稳定性、空数据 | 7 |
| `app/routes/edit/__tests__/table.columns.test.ts` | 阶段列合并单元格（连续/不连续）、承包商培训列整体合并、只读操作列隐藏、只读与编辑态渲染差异、特殊作业类型去重拼接 | 8 |
| `app/utils/__tests__/encrypt.test.ts` | Base64 模式、AES 加解密还原、不修改入参 | 3 |

### 1.3 执行结果

```text
pnpm test
Test Files  3 passed (3)
     Tests  18 passed (18)
```

`tsc --noEmit` 类型检查通过。

---

## 2. 未实现 / 不完整功能（不含附件上传）

| 序号 | 问题 | 位置 | 建议 |
| --- | --- | --- | --- |
| 1 | 培训弹窗“查询”“重置”按钮未绑定事件，`searchPayload` 条件不生效，回车无法搜索 | `app/routes/edit/modal.tsx:148-152` | 查询调用 `getTableData(props.extra.trainType)`；重置清空 `searchPayload` 后重新查询 |
| 2 | 列表页“重置”按钮未绑定事件 | `app/routes/list/index.tsx:130` | 调用 `searchFormRef.current?.resetFields()` 并重置页码后查询 |
| 3 | 列表搜索时间未格式化，`RangePicker` 的 `dayjs[]` 直接传给接口，与类型 `[string, string]` 不一致 | `app/routes/list/index.tsx:56-60` | 提交时格式化日期字符串，并确认后端字段为 `rangeTime` 还是 `searchStartTime/searchEndTime` |
| 4 | 培训弹窗标题写死为“选择警示教育内容”，承包商培训场景不正确 | `app/routes/edit/modal.tsx:126` | 根据 `props.extra.trainType` 动态设置标题 |
| 5 | 新增页无标题：列表跳转 `/edit?pageType=create`，但 `pageTypeWithTitle` 缺少 `create` | `app/routes/edit/index.tsx:25-29` | 补充 `create: '新增'` |
| 6 | 后端返回步骤的 `isAllowRemove` 未使用，已有步骤无法按该字段判断是否可删除 | `app/routes/edit/table.columns.tsx:178` | 视业务确认删除按钮显示条件 |

---

## 3. Bug / 风险点

### 3.1 较严重

1. **重新申请数据处理位置错误**
   - 位置：`app/routes/edit/index.tsx:179-195`
   - 现象：`detailData = result.data` 与 `result.data.cbsWorkTrainList = []` 写在 `workStepList?.forEach` 内部。`workStepList` 为空或 `null` 时，`detailData` 保持 `{}`，表单/详情不回显且 `cbsWorkTrainList` 未被清空；有数据时还会在循环中重复赋值。
   - 建议：将两处逻辑移到 `forEach` 外部。

2. **“保存预约”被强制校验**
   - 位置：`app/routes/edit/index.tsx:271`
   - 现象：`onSubmit` 无条件执行 `validateFields()`（之前仅在 `isSubmit` 时校验）。如果保存允许暂存草稿，会被必填校验拦截；若放开校验，需同时处理 `dayjs(undefined)` 会变成当前时间的问题。

3. **列表页首次加载重复请求**
   - 位置：`app/routes/list/index.tsx:62-65`、`79-82`
   - 现象：`onSearch` 更新 `pageData.total`，而 effect 依赖整个 `pageData`，`total` 变化触发第二次请求。
   - 建议：effect 只依赖 `current`、`pageSize`，或将查询触发与分页状态解耦。

4. **列表查询未重置页码**
   - 位置：`app/routes/list/index.tsx:56-60`、`98`
   - 现象：在非第 1 页提交查询仍带原 `current`，结果可能为空。
   - 建议：表单提交查询时将 `current` 重置为 1。

5. **表格 `dataSource` 可能为 null、缺少 `rowKey`**
   - 位置：`app/routes/edit/index.tsx:147`、`app/routes/list/index.tsx:145`
   - 现象：`extraFormData.workStepList!` 非空断言掩盖了详情接口返回 `null` 的可能；编辑页表格未设置 `rowKey`，且 API 行 `id` 被置为 `undefined`、手动新增行只有 `_id`，行 key 不唯一。
   - 建议：`dataSource={extraFormData.workStepList ?? []}`；编辑页 `rowKey={(record, index) => record.stepId ?? record._id ?? index}`；列表页设置 `rowKey='id'`。

### 3.2 中等 / 待确认

6. **弹窗请求与状态细节**
   - `app/routes/edit/modal.tsx:114-117`：初次挂载调用了一次不带 `trainType` 的 `getTableData()`，打开弹窗时又会请求一次，可移除首次调用。
   - 弹窗关闭后 `searchPayload` 未重置，再次打开时若上次搜索条件把需要回显的行过滤掉，`initTableState` 会匹配不到 `ids`。

7. **弹窗搜索后选中状态**
   - `selectedRows` 由 antd `onChange` 维护，切换搜索条件后之前选中的行仍在 state 中，点击确定会带回当前列表不可见的行，需确认是否符合预期。

8. **`cbsWorkTrainList` 字段语义冲突**
   - 表单中 `name='cbsWorkTrainList'` 原为“施工单位附件上传”，但作业流程表格“承包商培训学习”列和弹窗也写入该字段（类型为培训配置 `WorkTrainFormItemDto[]`）。
   - 详情页 `app/routes/edit/detail.tsx` 当前按“施工单位附件上传”展示该字段，实际展示的是培训配置名称，需核对后端字段含义，避免展示错位。

9. **请求层未处理业务错误**
   - `app/utils/request.ts:44-54`：仅判断 HTTP 200，未校验 `ResponseDto.code`；200 分支内的 `status === 401` 判断不会命中（401 由 error 分支处理），属于死代码。
   - 登录、保存、提交均无失败提示与防重复提交 loading。

10. **重新申请可编辑范围**
    - 目前仅给 `isEditable = true` 让“检查表名称”可编辑；“作业流程”列因 `stepId` 存在仍展示文本。如业务需要可编辑，需同步调整 `table.columns.tsx` 中的 `stepId` 判断。

11. **代码细节**
    - `useInitStepList` 实际为纯函数，但在事件处理中以 hook 形式调用，建议改名（如 `formatStepList`）以免误解。
    - `app/routes/edit/index.tsx:197` 残留 `console.log(detailData)`。
    - `app/api/index.ts` 中 `getTankAgainDetail` 缺少分号。
    - `app/routes/edit/form.tsx` 注释掉 Upload 后 `Button`、`Upload` 为未使用导入。
    - `app/routes/edit/modal.tsx:45` 的 `record.sourceFileName.original` 建议加可选链防御。

---

## 4. 后续测试计划

- 组件交互测试：引入 `@testing-library/react` + `jsdom`，覆盖培训弹窗回显选中、确定校验与回填、新增/删除步骤行、重新申请字段清空等。
- 建议将“重新申请数据清洗”提取为纯函数，便于单测并修复第 3.1 节第 1 条问题。
- 修复第 3.1 节问题后补充对应回归用例，形成第 2 轮报告。
