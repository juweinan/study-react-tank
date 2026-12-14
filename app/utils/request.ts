import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../stores';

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
    const { tenantCode, tenantId } = useAuthStore.getState()
    config.headers.set('service-code', 'TANK');
    config.headers.set('tenand-id', tenantId)
    config.headers.set('tenant-code', tenantCode)
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ---------- 响应拦截器（留空） ----------
// 可在这里统一处理业务错误码、401 跳转登录等
request.interceptors.response.use(
  (response) => {
    if (response.status === 200) {
      return response.data as ApiResponse;
    }
  },
  (error: AxiosError) => Promise.reject(error),
);

export default request;
