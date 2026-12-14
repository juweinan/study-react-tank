# React 19 练手项目

基于 React Router 框架模式搭建的 React 练手空架子，业务页面均为空白，按需自行填充。

## 技术栈

- React 19 + TypeScript
- React Router 8（框架模式，SSR）
- Vite 8
- Tailwind CSS 4
- Ant Design 6（已配置 SSR 样式提取，避免刷新闪烁）
- Axios（统一实例，拦截器留空）

## 目录结构

```
app/
├── api/                 # 接口封装（按业务模块拆分）
│   └── index.ts
├── routes/
│   ├── index.tsx        # "/" → 重定向到 /login
│   ├── login.tsx        # 登录页（空）
│   ├── list.tsx         # 列表页（空）
│   └── edit.tsx         # 编辑 / 详情页（空，路由 /edit/:id）
├── utils/
│   └── request.ts       # axios 实例 + 空拦截器
├── app.css              # Tailwind 入口
├── root.tsx             # 根布局（含 antd SSR 样式提取）
└── routes.ts            # 路由配置
```

## 路由

| 路径        | 页面           |
| ----------- | -------------- |
| `/`         | 重定向到 `/login` |
| `/login`    | 登录页         |
| `/list`     | 列表页         |
| `/edit/:id` | 编辑 / 详情页  |

## 开始使用

```bash
pnpm install   # 或 npm install
cp .env.example .env   # 按需修改代理目标
pnpm dev
```

默认地址：http://localhost:5173

## 环境变量

| 变量                 | 说明                                              |
| -------------------- | ------------------------------------------------- |
| `VITE_API_BASE_URL`  | axios 的 baseURL，开发环境填 `/api`               |
| `DEV_PROXY_TARGET`   | 开发环境代理目标，只在 `vite.config.ts` 中读取，不会打包进前端 |

`.env` 已被 git 忽略，变量说明以 `.env.example` 为准。

## 网络请求

`app/utils/request.ts` 中创建了 axios 实例，请求 / 响应拦截器均为空实现，可自行补充 token 注入、错误码处理、401 跳转等逻辑。

开发环境下 `/api` 开头的请求会由 vite proxy 转发到 `DEV_PROXY_TARGET`，从而解决跨域问题。

## 常用命令

```bash
pnpm dev         # 开发
pnpm build       # 构建
pnpm start       # 运行构建产物
pnpm typecheck   # 类型检查
```
