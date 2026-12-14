// 接口统一放在 app/api 下，按业务模块拆分文件，例如：

import request from '../utils/request';
import type { ResponseDto, TenantDto, LoginPayloadDto } from './types'

export function getTenantList(): Promise<ResponseDto<TenantDto[]>> {
  return request.get('/admin/tenant/list');
}

export function login(data: LoginPayloadDto) {
  return request.post('/auth/oauth/token', data)
}

export {};
