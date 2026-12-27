import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
  // 根路径根据登录状态重定向
  index('routes/index.tsx'),
  // 登录页（无需登录）
  route('login', 'routes/login/index.tsx'),
  // 以下路由都需要登录，统一由 auth-guard 守卫
  layout('routes/auth-guard.tsx', [
    // 列表页
    route('list', 'routes/list/index.tsx'),
    route('list-url', 'routes/list-url/index.tsx'),
    // 编辑 / 详情页（共用同一个页面）
    route('edit', 'routes/edit/index.tsx'),
  ]),
] satisfies RouteConfig;
