export interface ResponseDto<T> {
  code: string;
  data: T;
  msg: string;
}


export interface LoginPayloadDto {
  username?: string;
  password?: string;
  tenantCode?: string;
  grant_type?: string;
}

export interface TenantDto {
  tenantId?: number; 
  tenantCode?: string;
  id?: number
  name?: string
  code?: string
}