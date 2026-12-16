import { Outlet, redirect } from 'react-router';
import { useAuthStore } from '@/stores';

/**
 * 受保护路由的统一守卫（pathless layout）
 * 使用 clientLoader，只在浏览器中执行，避免在 SPA 预渲染阶段访问不存在的 localStorage
 */
export function clientLoader() {
  const { token } = useAuthStore.getState();
  if (!token) {
    throw redirect('/login');
  }
  return null;
}

export default function AuthGuard() {
  return <Outlet />;
}
