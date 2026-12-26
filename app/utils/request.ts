import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import qs from 'qs';

import { useAuthStore } from '@/stores';
import type { ResponseDto } from '@/api/types';
import { showErrorMessage } from '@/utils/message';

/** 业务成功码 */
const SUCCESS_CODE = 0;

/** 业务错误：HTTP 正常但接口返回的 code 不是成功码 */
export class BusinessError extends Error {
  code: number;

  constructor(code: number, message: string) {
    super(message);
    this.name = 'BusinessError';
    this.code = code;
  }
}

const request = axios.create({
  // 开发环境走 vite proxy（/api 会被代理到 DEV_PROXY_TARGET）
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
});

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

request.interceptors.response.use(
  (response: AxiosResponse<ResponseDto<unknown>>) => {
    const body = response.data;
    // 非统一包装结构（如文件流、第三方 OAuth 原始响应）直接返回
    if (!body || typeof body !== 'object' || typeof body.code !== 'number') {
      return response as unknown as typeof response;
    }
    // 业务成功：拦截器直接返回业务数据，调用方拿到的是 ResponseDto
    if (body.code === SUCCESS_CODE) {
      return body as unknown as typeof response;
    }
    // 业务失败：统一提示并 reject，调用方走 catch 分支
    const errorMessage = body.msg || '请求失败';
    showErrorMessage(errorMessage);
    return Promise.reject(new BusinessError(body.code, errorMessage));
  },
  (error: AxiosError<ResponseDto<unknown>>) => {
    // 登录失效：清空登录态并跳转登录页（已在登录页时不重复跳转）
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    } else {
      const errorMessage = error.response?.data?.msg || error.message || '网络异常，请稍后重试';
      showErrorMessage(errorMessage);
    }
    return Promise.reject(error);
  },
);

export default request;
