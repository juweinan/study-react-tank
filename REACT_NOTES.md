# React 实践笔记（list / edit 模块）

> 基于本项目 `list` 与 `edit` 两个模块的改造整理，只记录 **React / React Router / antd** 相关的模式、坑与结论。
> 通用 JS 异常处理（如 `try/catch`、Promise unhandled rejection 之类）不在此列。

---

## 1. 状态设计

### 1.1 单一数据源：把"查询条件 + 分页"合成一个对象

列表页最初把查询状态拆成了三处：`Form` 内部的表单值、`lastSearchPayload` ref、`pageData` state。三者需要手动同步，于是出现了"第 2 页点重置时仍带着旧筛选条件""`pageData` 被两个入口各写一次"等问题。

改造后，**已生效的筛选条件 + 分页**合并为同一个对象（`app/routes/list/model.ts`）：

```ts
/** 表单里的筛选条件 */
export interface TankListSearchValues {
  searchDeptId?: number;
  rangeTime?: [Dayjs | null, Dayjs | null];
  isAll?: 'Y' | 'N';
  keyword?: string;
}

/** 查询状态：筛选 + 分页，字段都是确定的 */
export interface TankListQuery extends TankListSearchValues {
  current: number;
  pageSize: number;
}
```

所有交互都只做一件事——**算出新的 query**：

```ts
// 提交筛选：页码回到 1
const onSearch = (values: TankListSearchValues) =>
  setQuery((prev) => ({ ...prev, ...values, current: 1 }));

// 重置：回到初始查询（保留用户选的每页条数）
const onReset = () => setQuery((prev) => ({ ...INIT_SEARCH_QUERY_DATA, pageSize: prev.pageSize }));

// 翻页：只改分页，筛选条件原样保留
const onPageChange = (current: number, pageSize: number) =>
  setQuery((prev) => ({ ...prev, current, pageSize }));
```

要点：

- **一个状态只有一个写入入口**；`records / total / loading` 是请求结果，不要在交互函数里手动同步。
- 排查 bug 时可以问自己："这份数据现在有几处可以写它？"多于一处就要警惕。

### 1.2 草稿 vs 已生效：表单值和查询状态分开

antd `Form` 内部维护的是"用户正在输入、还没提交"的**草稿**；点"查询"时才把值提交进 `query`。这两者天然不是同一份数据，不需要强行合并：

- 草稿：`Form` 内部管理，只在 `onFinish` 时把值交出去；
- 已生效：`query`（或 URL），驱动请求；
- 重置时：本地清掉表单草稿 + 把 query 写回初始值。

### 1.3 派生状态不要放进 state

详情/编辑页最初：

```ts
const [pageType, setPageType] = useState('');
useEffect(() => { setPageType(searchParams.get('pageType') || ''); }, []);
```

首帧 `pageType === ''`，详情页会先渲染成"可编辑表单 + 保存按钮"，effect 跑完才切回来。正解是**同步派生**：

```ts
const [searchParams] = useSearchParams();
const id = searchParams.get('id') || undefined;
const pageType = (searchParams.get('pageType') as EditPageType) || 'create';
```

凡是能从 props / URL / 其他 state 算出来的值，尽量在渲染时直接算，而不是 `useState + useEffect` 去"同步"。其他例子：

- 列表 B 的 `pageData` 由 `query` + `total` 派生；
- 列表 C 的 `loading` 来自 `useNavigation().state`，不用自己维护。

### 1.4 状态合并：关联状态合并成一个对象

`TankWorkStepTable` 原本用两个 state 描述弹窗：

```ts
const [trainModalShow, setTrainModalShow] = useState(false);
const [trainModalExtra, setTrainModalExtra] = useState<TrainModalPropDto>({ ... });
```

两个 state 可以出现"开着但 extra 还是旧的"的中间态。改为一个可空对象：

```ts
const [modal, setModal] = useState<TrainModalPropDto | null>(null);
// 打开：setModal({ rowIds, trainType, index })
// 关闭：setModal(null)

<TrainTableModal show={modal !== null} extra={modal ?? {}} ... />
```

**同时变化的多个 state 可以考虑合成一个对象**，否则总有不一致的瞬间。

### 1.5 不可变更新与 useImmer 的适用场景

- 扁平对象不需要 `useImmer`：列表 `pageData`、弹窗 `searchPayload` 用 `useState` + 展开即可。
- 嵌套结构适合 `useImmer`：`extraFormData` 里的 `workStepList` 需要 `splice`、按 index 改字段，用 immer 的 draft 最自然。
- 不要原地修改接口返回对象（如 reapply 时直接 `result.data.workStepList.forEach(step => step.xxx = ...)`），用 `map` 生成新对象：

```ts
const { workStepList, ...restDetail } = result.data;
detailData = {
  ...restDetail,
  cbsWorkTrainList: [],
  workStepList: workStepList?.map((stepItem) => ({
    ...stepItem,
    checklistId: undefined,
    checklistName: undefined,
    ticketTypes: [],
    workTrainList: [],
    isEditable: true,
  })),
};
```

---

## 2. 列表页数据流：B 方案与 C 方案

### 2.1 方案 B：query state + useEffect（`app/routes/list/hooks/pageHook.ts`）

```ts
const [query, setQuery] = useState<TankListQuery>(INIT_SEARCH_QUERY_DATA);
// 其它 state：loading / tableData / total

useEffect(() => {
  let canceled = false;
  setLoading(true);
  getTankPage(buildQueryPayload(query))
    .then((result) => {
      if (canceled) return;
      setTableData(result.data.records);
      setTotal(result.data.total);
    })
    .catch(() => {})
    .finally(() => {
      if (!canceled) setLoading(false);
    });
  return () => {
    canceled = true;
  };
}, [query]);
```

特点：

- 组件自己拉数据，数据流清晰：交互 → 改 query → effect 请求 → 更新结果；
- 竞态、loading、初始加载都要自己处理；
- 状态只在组件生命周期内，跳到详情页再回来会丢失筛选和页码。

### 2.2 方案 C：URL + clientLoader（`app/routes/list-url/`）

把 query 存在 URL 查询参数里，请求交给路由的 `clientLoader`：

```ts
// 每次导航到 /list-url（含 URL 参数变化）先执行：URL → 查询状态 → 请求
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const query = parseQuery(new URL(request.url).searchParams);
  try {
    const result = await getTankPage(buildQueryPayload(query));
    return { query, tableData: result.data.records, total: result.data.total };
  } catch {
    return { query, tableData: [], total: 0 };
  }
}

export default function ListUrlPage({ loaderData }: Route.ComponentProps) {
  const { query, tableData, total } = loaderData;
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  const onSearch = (values: TankListSearchValues) => {
    setSearchParams(serializeQuery({ ...query, ...values, current: 1 }));
  };
  const onReset = () => {
    setSearchParams(serializeQuery({ ...INIT_SEARCH_QUERY_DATA, pageSize: query.pageSize }));
  };
  const onPageChange = (current: number, pageSize: number) => {
    setSearchParams(serializeQuery({ ...query, current, pageSize }), { replace: true });
  };
  ...
}
```

要点：

- `setSearchParams(...)` 本质是一次 `navigate('/list-url?新参数')`，会触发路由导航 → 重新执行 `clientLoader`；
- 同一路由组件不会卸载重挂，只是拿到新的 `loaderData` 重新渲染；
- 查询状态要有 `parseQuery`（URL → query）和 `serializeQuery`（query → URL）两个纯函数；Dayjs 进 URL 前必须 `format` 成字符串；
- `replace: true` 用于翻页，避免历史记录被逐页塞满；
- 顺带解决：刷新保持、分享链接、详情返回恢复条件、浏览器前进后退。

### 2.3 clientLoader 要点

- 参数 `{ request, params }`：`request.url` 是目标地址（含 query）；`params` 是路径参数（如 `/edit/:id` 的 `id`），**query 参数不在 params 里**；
- 首次进入/刷新时在组件首次渲染前执行，组件拿到 `loaderData` 时数据一定就绪；
- 默认每次导航都会重新执行所有匹配路由的 loader（revalidation），可用 `shouldRevalidate` 控制；
- 返回值成为组件的 `loaderData`（通过 props 传入，也可用 `useLoaderData()` 读取）；
- 竞态由框架处理：新导航会取消旧导航，旧 loader 结果被丢弃，`request.signal` 会 abort；
- loader 抛错会落到最近的 `ErrorBoundary`，所以预期内的错误可在 loader 里消化（返回降级数据），意外错误留给 ErrorBoundary；
- 没有缓存，每次导航都会重新请求（需要缓存时考虑 TanStack Query 等方案）。

### 2.4 `Route` 类型从 `./+types/index` 取的原因

`react-router typegen` 会按**源码路径镜像**生成类型文件：

```
app/routes/list-url/index.tsx  →  .react-router/types/app/routes/list-url/+types/index.ts
```

`tsconfig.json` 的 `rootDirs: [".", ".react-router/types"]` 让 `./+types/index` 能解析到生成文件。生成文件里从模块导出推导 `Route.ClientLoaderArgs`、`Route.ComponentProps` 等类型。

- 写成 `../+types` 会解析到 `.react-router/types/app/routes/+types/index.ts`——那是给 `app/routes/index.tsx`（无 loader 的根重定向路由）用的，`loaderData` 会被推断为 `never`；
- 生成文件不要手改；新加路由后跑一次 `pnpm typecheck` 或 `pnpm dev` 触发 typegen。

### 2.5 何时选 B / C

- **B**：状态只在页面生命周期内、不需要分享/刷新恢复，简单直接；
- **C**：列表页/筛选页需要"刷新保持、可分享、详情返回恢复"，React Router 框架模式下的原生做法；零额外依赖；
- 更重需求（跨页面缓存、失效刷新、轮询等）再考虑 TanStack Query。

---

## 3. 表单与数据组合（antd Form）

### 3.1 三层数据怎么分工

复杂表单页常见三类数据，关键原则是**每个字段只有一个可写归属**：

| 数据 | 归属 | 说明 |
|---|---|---|
| 表单字段 | `Form` store | 有 `Form.Item` 注册的标量字段（输入框、日期、下拉等） |
| 非表单可写数据 | `extraFormData`（`useImmer`） | 步骤表格 `workStepList`、培训 `cbsWorkTrainList`、`tankName` 等由交互修改、不通过 Form 渲染的数据 |
| 详情展示快照 | `detailData`（`useState`） | 接口返回的完整数据，只读，详情组件从中取字段展示 |

类型上把边界写死（`app/routes/edit/model.ts`）：

```ts
export type TankFormField = (typeof FORM_FIELD_NAMES)[number];

/** 表单字段的值（时间字段在表单中是 Dayjs） */
export type TankFormValues = Omit<Pick<TankWorkDto, TankFormField>, 'preStartTime' | 'preEndTime'> & {
  preStartTime?: Dayjs;
  preEndTime?: Dayjs;
};

/** 非表单字段（步骤、培训、附件等） */
export type TankExtraFormData = Partial<Omit<TankWorkDto, TankFormField>>;
```

加载详情后拆分：

```ts
setDetailData(detailData);                         // 详情展示用完整数据
setExtraFormData(getExtraFormData(detailData));    // 剔除表单字段后的可写数据
// 表单字段只写 Form
form.setFieldsValue(initFormData);
```

提交时两边字段集合互不重叠，不再依赖 `{ ...extra, ...form }` 的覆盖顺序：

```ts
const formValues = form.getFieldsValue(); // 只返回已注册的 Form.Item 字段
const payload = {
  ...extraFormData,
  ...formValues,
  workStepList: extraFormData.workStepList?.map((item, sort) => ({ ...item, sort })),
  preStartTime: dayjs(formValues.preStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
  preEndTime: dayjs(formValues.preEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
};
```

典型的坑：曾把 `cbsWorkTrainList` 放进 `FORM_FIELD_NAMES` 又没有对应 `Form.Item`。详情加载时它被 `setFieldsValue` 写进了 Form store（旧值），弹窗选择只更新了 `extraFormData`，提交时 `getFieldsValue(true)` 把旧值捞出来覆盖了新值。

### 3.2 `getFieldsValue()` vs `getFieldsValue(true)`

- `form.getFieldsValue()`：只返回**当前已注册（挂载中）的 `Form.Item`** 字段的值；通过 `setFieldsValue` 塞进 store 但没有任何 `Form.Item` 的字段不会返回；
- `form.getFieldsValue(true)`：返回**整个 store**，包括未注册但被 `setFieldsValue` 写过的值、卸载后 `preserve` 保留的值；它直接返回 store 对象，不要原地修改；
- "已注册"是动态的：`Form.Item` 挂载时注册、卸载时注销。折叠面板里从没展开过的字段不算已注册；
- 提交时优先用 `getFieldsValue()`（不带 `true`），前提是非表单字段不要塞进 Form store。

### 3.3 字段列表单一来源 + 编译期校验

`FORM_FIELD_NAMES` 和 `Form.Item` 两处维护容易漂移。做法：从 `FORM_FIELD_NAMES` 推导字段联合类型，用 `Record<TankFormField, ...>` 配置驱动渲染（`app/routes/edit/components/TankForm.tsx`）：

```ts
export type TankFormField = (typeof FORM_FIELD_NAMES)[number];

const formFields: Record<TankFormField, FormFieldConfig> = {
  applyUnit: { label: '申请单位', rules: [...], control: <TreeSelect ... /> },
  applicantName: { ... },
  // ...
};

return (
  <Row gutter={7}>
    {FORM_FIELD_NAMES.map((name) => {
      const { label, rules, control } = formFields[name];
      return (
        <Col span={12} key={name}>
          <Form.Item label={label} name={name} rules={rules}>
            {control}
          </Form.Item>
        </Col>
      );
    })}
  </Row>
);
```

`Record<TankFormField, ...>` 双向检查：`FORM_FIELD_NAMES` 加了字段但配置没写 → 缺少属性报错；配置里多写了不在 `FORM_FIELD_NAMES` 里的 key → 多余属性报错。

### 3.4 Form 实例：`useForm` / `useFormInstance` / `ref`

| | `<Form ref={formRef}>` | `Form.useForm()` |
|---|---|---|
| 谁创建实例 | `Form` 内部创建，挂载后赋给 ref | hook 创建，首次渲染就可用 |
| 可用时机 | 挂载前是 `null` | 一开始就能调用 |
| 如何连接到表单 | `ref` | `<Form form={form}>` |

- 父层（`useEditPage`）用 `const [form] = Form.useForm<TankFormValues>()` 创建实例，传给 `<Form<TankFormValues> form={form}>`；
- 子组件（`TankForm`，渲染在 `<Form>` 内部）用 `Form.useFormInstance<TankFormValues>()` 直接取实例，**不需要 prop 传递 `formRef`**；
- `useFormInstance` 的前提是组件在某个 `<Form>` 子树内（读的是 Form 的 Context），并不要求父组件用 `useForm`——即使父组件只用 `ref`，Form 也会把内部实例放进 Context；
- 子组件里调用 `Form.useForm()` 是新建一个独立实例，不会自动连到外层 Form。

### 3.5 `Form.Item` 不要包非表单控件

```tsx
// 错误写法：Form.Item 会克隆子元素并注入 value / onChange，
// 覆盖掉 Table 自己的 onChange，还在 store 里留下幽灵字段
<Form.Item name='workStepList'>
  <Table dataSource={...} columns={...} />
</Form.Item>
```

表格数据由 `extraFormData` 控制、没有校验规则，直接放 `<Table>`（或去掉 `name`），不要让 Form 托管。

### 3.6 受控组件注意事项

- 值可能为 `undefined` 的受控输入框用 `value={value ?? ''}`，避免首次非受控、输入后变受控的警告；
- 只作为触发器的输入框（点击弹窗选择）加 `readOnly`，避免"有 value 没有 onChange"的警告；
- `Select` 配 `allowClear` 时，清空回调里 `option` 是 `undefined`，解构前要判空，并同步清理由它带出的关联字段：

```ts
const onTankNameChange = (option?: TankListDto | TankListDto[]) => {
  if (Array.isArray(option)) return;
  if (!option) {
    setExtraFormData((draft) => {
      draft.tankName = undefined;
      draft.tankTypeName = undefined;
    });
    form.setFieldsValue({ workName: undefined, tankMedium: undefined, tankType: undefined });
    return;
  }
  // ...
};
```

### 3.7 表单初始回显与草稿覆盖

- C 方案中 `SearchForm` 用 `initialValues={queryToFormValues(query)}` 保证刷新首帧就回显，再用 `useEffect` 在 URL 变化（前进后退等）时 `setFieldsValue` 同步；
- 重置按钮需要同时清掉表单草稿与已生效条件；如果 URL 本来已是初始值、effect 不会重新触发，草稿要按钮自己清；
- 留意 effect 依赖：如果依赖整个 `rangeTime` 数组引用，`parseQuery` 每次导航都新建数组，翻页时会被误触发覆盖用户未提交的草稿，可改依赖值（`valueOf()` 等）。

---

## 4. 异步与竞态

### 4.1 `useEffect` 中用 cleanup 丢弃过期请求

适用：B 方案的列表请求、弹窗打开时的初始化。

```ts
useEffect(() => {
  let canceled = false;
  setLoading(true);
  fetchData(query)
    .then((data) => {
      if (canceled) return;
      setData(data);
    })
    .finally(() => {
      if (!canceled) setLoading(false); // finally 也要判断 canceled
    });
  return () => {
    canceled = true;
  };
}, [query]);
```

- query 变化时 React 先执行上一次 effect 的 cleanup，再执行新 effect，所以旧请求返回时 `canceled === true`，不会覆盖新结果；
- `loading` 的 `finally` 如果不判断 `canceled`，旧请求结束会把新请求还在进行中的 loading 提前熄掉。

### 4.2 事件回调里的竞态：请求序号 ref

适用：不经过 effect 的异步操作，例如 `TankForm` 选"储罐作业方式"后加载步骤。

```ts
const requestId = useRef(1);

const onTankWorkTypeChange = async (tankFlowId?: string, option?: ...) => {
  if (!tankFlowId) {
    requestId.current++; // 清空时让在途请求失效
    setExtraFormData((draft) => {
      draft.tankWorkType = undefined;
      draft.workStepList = [];
      draft.cbsWorkTrainList = [];
    });
    return;
  }
  const current = ++requestId.current;
  const result = await getFlowItemConfigList({ tankFlowId });
  if (current !== requestId.current) return; // 过期响应丢弃
  // 应用结果...
};
```

同样的模式也用在 `TrainTableModal.getTableData`：每次请求递增 id，响应回来对不上就丢弃，`finally` 里只有最新请求才关闭 loading。

### 4.3 React Router 导航的竞态处理

C 方案中不需要写 `canceled` / 请求序号：新导航（新的 `setSearchParams`）会取消上一次导航，旧 loader 的结果不会提交。处理结果写入旧导航的路径被框架屏蔽。

### 4.4 loading 的状态位置

- 提交类操作把 `setLoading(true)` 放在 `await validateFields()` **之前**，否则校验期间按钮还不是 loading 状态，可能被双击触发两次提交；`setLoading(false)` 放 `finally`；
- 详情加载 + 选项加载组合成页面 loading：`detailLoading || (pageType !== 'detail' && formOptions.loading)`，期间用 `Spin` 并与按钮 `disabled` 联动；
- 过期请求对应的 `finally` 不要关闭 loading（见 4.1）。

### 4.5 effect 依赖数组的语义

- 依赖数组不是"每个依赖各触发一次"：一次渲染提交后，只要任意一项和上次不同，effect 只执行一次；
- 弹窗初始化依赖写成 `[props.show, props.extra.trainType, props.extra.rowIds]`：打开时三者同时变化仍只执行一次；打开期间父组件重渲染若引用不变则不会重复请求；
- 只依赖 `[props.show]` 能跑是因为父组件批处理让 props 同时更新，属隐式依赖，很脆弱；
- 数组/对象依赖按引用比较：`parseQuery` 每次返回新数组、父组件传字面量 `{}` 都会导致每次渲染都变，取值类型依赖或用稳定引用。

---

## 5. 组件交互细节

### 5.1 跨搜索保留勾选

`TrainTableModal` 中表格搜索会换一批 `dataSource`。要保留跨搜索的勾选：

- `rowSelection` 开启 `preserveSelectedRowKeys: true`；
- 不能只维护 `selectedRows` state（换数据后 AntD 回调里只有当前页的行），用 `Map` 按 key 保存完整行数据：

```ts
const selectedRowMapRef = useRef(new Map<React.Key, TrainConfigInfoDto>());

const rowSelection = {
  selectedRowKeys,
  preserveSelectedRowKeys: true,
  onChange: (keys, rows) => {
    const keySet = new Set(keys);
    selectedRowMapRef.current.forEach((_, key) => {
      if (!keySet.has(key)) selectedRowMapRef.current.delete(key);
    });
    rows.forEach((row) => selectedRowMapRef.current.set(row.id, row));
    setSelectedRowKeys(keys);
  },
};

const onModalOk = () => {
  const selectedRows = selectedRowKeys
    .map((key) => selectedRowMapRef.current.get(key))
    .filter((row): row is TrainConfigInfoDto => Boolean(row));
  // ...
};
```

### 5.2 key 的稳定性

- 新增行的 `key` 不能随便用可能重复的值；原来用 `Date.now()` 生成 `_id`，同一毫秒连续新增会撞 key，改为 `useRef` 自增；
- `rowKey` 函数参数 `index` 在 antd 类型里是 `number | undefined`，回退到 index 时需要 `?? 0`。

### 5.3 错误边界是否需要每个页面都写

- React Router 中 loader / 渲染抛错会找最近的 `ErrorBoundary`，兜底在 root 写一个即可；
- 预期内的请求错误（业务失败、网络失败）在 loader 里消化成降级数据 + 请求层提示，比整页进错误页体验好；
- 路由级 `ErrorBoundary` 按需加：需要保留外层布局、需要"重试"按钮、需要业务定制错误 UI 时；
- 注意 ErrorBoundary 只抓 loader/action 和渲染期错误，抓不到事件回调、effect 里的异步错误。

---

## 6. useMemo / useCallback

### 6.1 判断标准

满足以下之一才考虑 memo：

1. 计算确实昂贵（大数组排序/过滤/复杂映射）；
2. 引用稳定是语义要求：传给 `React.memo` 子组件，或被放进 `useEffect` / 其他 hook 的依赖数组；
3. React DevTools Profiler 测得是热点。

`useCallback` 几乎总是和 `React.memo` 成对出现，单独使用没有意义，因为普通组件每次渲染本来就会重建回调。

### 6.2 两个模块的结论

- **list**：不需要。查询状态合并后一次渲染只创建少量对象；`Table` 不会因 `columns` 引用稳定而跳过渲染，`getTableColumns` 每渲染重建成本可忽略；页面列表列本身没有 memo 子组件。
- **edit**：不需要。
  - 基本信息表单输入由 antd Form 内部订阅驱动，不会重渲染 `EditPage`；
  - `TankForm` 的 `formFields` 配置每次渲染重建只是 10 个对象的 JSX 描述，成本远小于依赖写漏导致旧数据的风险；
  - `getTableColumns` 的 `onCell` 依赖 `workStepList`，本来就会随编辑变化；
  - `TrainTableModal` 的 `tableColumns` 已提升为模块常量。

### 6.3 唯一值得关注的候选点

作业流程表格中手动新增行的 `stepName` 输入框是受控的，每敲一个字符都会 `setExtraFormData` → `EditPage` / `TankWorkStepTable` / `Table` 重渲染一次。步骤通常十几行，无需处理；若未来行数很大导致输入卡顿，优先考虑：

1. 用 Profiler 确认热点；
2. 把可编辑行拆成带局部 state 的子组件，或非受控输入 + `onBlur` 提交；
3. 届时再配 `React.memo` + `useCallback`。

---

## 7. React 相关 Bug 速查

| 问题 | 现象 | 正解 |
|---|---|---|
| 查询状态分散在 Form / ref / state | 重置带旧条件、分页状态不一致 | 合成单一 `TankListQuery`，一个写入入口 |
| 派生值用 `useState + useEffect` 同步 | 详情页首帧闪出可编辑表单和按钮 | 渲染期直接从 URL/props 派生 |
| 用 `ref` 记"上次查询条件" | 和分页 state 不同步 | 查询与分页合并到同一对象 |
| 表单字段与非表单字段同名同存 | 弹窗改了不生效，提交被旧值覆盖 | 字段唯一归属 + `getFieldsValue()` + 类型 `Omit` 隔离 |
| `getFieldsValue(true)` 取"全部" | 未注册的 store 旧值混入 payload | 提交用 `getFieldsValue()`，非表单数据不进 Form store |
| `FORM_FIELD_NAMES` 与 `Form.Item` 两处维护 | 加字段后静默漏渲染/漏初始化 | `Record<TankFormField, ...>` 配置驱动 + `FORM_FIELD_NAMES.map` |
| `Form.Item` 包 `Table` | Table 的 `onChange` 被覆盖 | 不包 Form.Item / 去掉 `name` |
| 受控输入 `value={undefined}` / 无 `onChange` | controlled/uncontrolled 警告 | `value ?? ''`、`readOnly` |
| `Select allowClear` 清空 | `option` 为 `undefined`，解构报错；关联字段残留 | 判空分支并清理联动字段 |
| 连续触发异步请求 | 旧响应覆盖新结果 | effect cleanup `canceled` / 请求序号 ref / 路由导航自动取消 |
| `finally` 不判断 `canceled` | 旧请求结束提前关闭 loading | `if (!canceled) setLoading(false)` |
| 提交按钮在校验期间未 loading | 双击发两次请求 | `setLoading(true)` 放在 `await validateFields()` 之前 |
| 弹窗 show 与上下文两个 state | 中间态不一致 | 合并为一个 `modal | null` state |
| 弹窗初始化 effect 只依赖 `show` | 隐式依赖，时机脆弱 | 依赖 `[show, trainType, rowIds]` 并带 cleanup |
| 跨搜索保留勾选 | 换搜索条件后选中丢失或拿不到完整行 | `preserveSelectedRowKeys` + `Map<key, row>` |
| 新增行 `key` 用 `Date.now()` | 同毫秒连点撞 key | `useRef` 自增 |
| 原地修改接口返回对象 | 引用被改，后续难以追踪 | `map` / 展开生成新对象 |
| 扁平对象用 `useImmer` | 不必要的复杂度 | `useState` + 展开；嵌套编辑才用 immer |
| 每个页面都写 `ErrorBoundary` | 重复代码 | root 兜底 + 预期错误在 loader 消化 + 按需加路由级 |
| 强行加 `useMemo` / `useCallback` | 无收益、依赖写漏反而出 bug | 按 6.1 三条标准，Profiler 驱动 |
