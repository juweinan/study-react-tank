import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import qs from 'qs';

import { useAuthStore } from '@/stores';

/** 后端统一响应结构，按实际接口约定调整 */
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

const request = axios.create({
  // 开发环境走 vite proxy（/api 会被代理到 DEV_PROXY_TARGET）
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
});

// ---------- 请求拦截器（留空） ----------
// 可在这里统一注入 token、租户 ID、语言等请求头
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { tenantCode, tenantId, token } = useAuthStore.getState();

    config.headers.set('service-code', 'TANK');
    config.headers.set('tenant-id', tenantId);
    config.headers.set('tenant-code', tenantCode);

    if (!config.headers.get('skipToken')) {
      config.headers.set('authorization', `Bearer ${token}`);
    }

    if (config.method === 'post' && config.headers.get('Content-Type') === 'application/x-www-form-urlencoded') {
      config.data = qs.stringify(config.data);
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ---------- 响应拦截器（留空） ----------
// 可在这里统一处理业务错误码、401 跳转登录等
request.interceptors.response.use(
  (response) => {
    if (response.status === 200) {
      // 拦截器直接返回业务数据，调用方拿到的是 ApiResponse 而不是 AxiosResponse
      return response.data as unknown as typeof response;
    }
    if (response.status === 401) {
      // TODO: 没有登录权限，跳转到登录页面
    }
    return response;
  },
  (error: AxiosError) => {
    // 登录失效：清空登录态并跳转登录页（已在登录页时不重复跳转）
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }
    return Promise.reject(error);
  },
);

export default request;
