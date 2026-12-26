// 接口统一放在 app/api 下，按业务模块拆分文件，例如：
import request from '@/utils/request';
import type {
  ResponseDto,
  ResponsePageDto,
  TenantDto,
  LoginPayloadDto,
  UserInfoDto,
  TankListPayloadDto,
  TankListDto,
  TankWorkDto,
  DeptTreeDto,
  DictDto,
  TankWorkTypeDto,
  TankWorkStepDto,
  TrainConfigListPayload,
  TrainConfigInfoDto,
  ChecklistDto,
} from '@/api/types';

/**
 * 获取租户列表
 * @returns
 */
export function getTenantList(): Promise<ResponseDto<TenantDto[]>> {
  return request.get('/admin/tenant/list');
}

/**
 * 登录
 * @param data
 * @returns
 */
export function login(data: LoginPayloadDto): Promise<ResponseDto<{ access_token: string }>> {
  return request.post('/auth/oauth/token', data, {
    headers: {
      skipToken: true,
      Authorization: 'Basic ' + window.btoa('zbcloud:zbcloud'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
}

/**
 * 获取用户信息
 * @returns
 */
export function getUserInfo(): Promise<ResponseDto<UserInfoDto>> {
  return request.get('/admin/user/info');
}

/**
 * 储罐作业分页
 * @param params
 * @returns
 */
export function getTankPage(params: TankListPayloadDto): Promise<ResponsePageDto<TankWorkDto>> {
  return request.get('/tank/tank/work/page', { params });
}

/**
 * 获取部门树
 * @param params
 * @returns
 */
export function getDeptTree(params: {
  deptTypes?: string;
  isContractor?: string;
  withParent?: boolean;
}): Promise<ResponseDto<DeptTreeDto[]>> {
  return request.get('/admin/dept/tree', { params });
}

/**
 * 储罐列表（表单储罐名称）
 * @returns
 */
export function getTankList(): Promise<ResponseDto<TankListDto[]>> {
  return request.get('/tank/tank/list');
}

/**
 * 获取字典（根据字典类型）
 * @param type
 * @returns
 */
export function getDictListByType(type: string): Promise<ResponseDto<DictDto[]>> {
  return request.get(`/admin/dict/type/${type}`);
}

/**
 * 获取储罐作业类型数据
 * @returns
 */
export function getTankWorkType(): Promise<ResponseDto<TankWorkTypeDto[]>> {
  return request.get('/tank/tank/flow/list', { params: { isTopScope: 'Y' } });
}

/**
 * 根据流程 id 获取流程步骤
 * @param params
 * @returns
 */
export function getFlowItemConfigList(params?: { tankFlowId: string }): Promise<ResponseDto<TankWorkStepDto[]>> {
  return request.get('/tank/tank/flow/step/list', { params });
}

export function getTrainConfigList(params: TrainConfigListPayload): Promise<ResponseDto<TrainConfigInfoDto[]>> {
  return request.get('/tank/train/config/list', { params });
}

export function getCheckList(params: { isEnable: string }): Promise<ResponseDto<ChecklistDto[]>> {
  return request.get('/tank/checklist/list', { params });
}

/** 储罐作业保存 */
export function createTankProject(data: Partial<TankWorkDto>): Promise<ResponseDto<boolean>> {
  return request({
    url: '/tank/tank/work/save',
    method: 'post',
    data,
  });
}

/** 储罐作业提交 */
export function submitTankProject(data: Partial<TankWorkDto>): Promise<ResponseDto<boolean>> {
  return request({
    url: '/tank/tank/work/submit',
    method: 'post',
    data,
  });
}

export function getTankDetail(id?: string): Promise<ResponseDto<Partial<TankWorkDto>>> {
  return request({
    url: `/tank/tank/work/${id}`,
    method: 'get',
  });
}

export function getTankAgainDetail(id?: string): Promise<ResponseDto<Partial<TankWorkDto>>> {
  return request({
    url: `/tank/tank/work/again/${id}`,
    method: 'get',
  });
}
