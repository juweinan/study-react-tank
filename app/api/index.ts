// 接口统一放在 app/api 下，按业务模块拆分文件，例如：
import request from '@/utils/request';
import type {
  ResponseDto,
  ResponsePageDto,
  TenantDto,
  LoginPayloadDto,
  UserInfoDto,
  TankListPayloadDto,
  TankWorkDto,
  DeptTreeDto,
} from '@/api/types';

export function getTenantList(): Promise<ResponseDto<TenantDto[]>> {
  return request.get('/admin/tenant/list');
}

export function login(data: LoginPayloadDto): Promise<ResponseDto<{ access_token: string }>> {
  return request.post('/auth/oauth/token', data, {
    headers: {
      skipToken: true,
      Authorization: 'Basic ' + window.btoa('zbcloud:zbcloud'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
}

export function getUserInfo(): Promise<ResponseDto<UserInfoDto>> {
  return request.get('/admin/user/info');
}

export function getTankList(params: TankListPayloadDto): Promise<ResponsePageDto<TankWorkDto>> {
  return request.get('/tank/tank/work/page', { params });
}

export function getDeptTree(params: { isContractor: string }): Promise<ResponseDto<DeptTreeDto[]>> {
  return request.get('/admin/dept/tree', { params });
}

export {};
