import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  // 根路径重定向到登录页
  index('routes/index.tsx'),
  // 登录页
  route('login', 'routes/login/index.tsx'),
  // 列表页
  route('list', 'routes/list/index.tsx'),
  // 编辑 / 详情页（共用同一个页面）
  route('edit/:id', 'routes/edit.tsx'),
] satisfies RouteConfig;
