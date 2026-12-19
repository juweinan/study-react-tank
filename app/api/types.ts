/** 接口响应体 */
export interface ResponseDto<T> {
  code: string;
  data: T;
  msg: string;
}

/** 分页列表接口响应体 */
export interface ResponsePageDto<T> {
  code: string;
  data: {
    current: number;
    pages: number;
    size: number;
    total: number;
    records: T[];
  };
  msg: string;
}

/** 登录请求体 */
export interface LoginPayloadDto {
  username?: string;
  password?: string;
  tenantCode?: string;
  grant_type?: string;
}

export interface TenantDto {
  tenantId?: number;
  tenantCode?: string;
  id?: number;
  name?: string;
  code?: string;
}

/** 登录用户基本信息（登录成功后根据 token 获取） */
export interface UserInfoDto {
  sysUser: SysUserDto;
  permissions: string[];
  roles: string[];
  roleCodes: string[];
  sysRoles: SysRoleDto[];
  additionalRoleIds: string[] | null;
  additionalPermissions: string[] | null;
  additionalMenuIds: string[] | null;
  additionalSysDataScopes: string[] | null;
  deptPerson: Record<string, unknown>;
  sysTenant: SysTenantDto;
  site: string | null;
  mainDeptId: string;
  mainDeptIdName: string;
  tradeType: string | null;
  mainDeptCompanyId: string;
  mainDeptCompanyIdName: string;
  mainDeptTopCompanyId: string;
  mainDeptTopCompanyIdName: string | null;
  mainCompany: MainCompanyDto;
  sysPostList: unknown[];
  otherPasswords: unknown | null;
  territorialDeptId: string;
  territorialDeptIdContractor: string;
  territorialDeptIdName: string;
  zbcloudUserType: string;
  lastPasswordChangeTimeLimit: string | null;
  tradeTypeName: string | null;
  mainDeptIdContractor: string;
}

export interface SysUserDto {
  userId: string;
  username: string;
  password: string | null;
  lockFlag: string;
  phone: string | null;
  avatar: string | null;
  deptId: string[] | null;
  mainDeptId: string | null;
  mainDeptCode: string | null;
  wxOpenid: string | null;
  miniOpenid: string | null;
  qqOpenid: string | null;
  giteeLogin: string | null;
  oscId: string | null;
  dingDingId: string | null;
  nickname: string | null;
  weComId: string | null;
  name: string | null;
  email: string | null;
  idCard: string | null;
  idCardImg: string | null;
  edu: string | null;
  major: string | null;
  gender: string | number | null;
  accountType: number;
  isContractor: string;
  isLabor: string | null;
  isTemp: string | null;
  laborCompanyId: string | null;
  laborCompany: string | null;
  affiliateCompany: string | null;
  isTrain: string | null;
  visitStartTime: string | null;
  visitEndTime: string | null;
  entryTime: string | null;
  godView: string;
  createTime: string | null;
  updateTime: string | null;
  delFlag: string;
  createBy: string | null;
  updateBy: string | null;
  tenantId: string;
  sourceFrom: string | null;
  sourceId: string | null;
  sourceDeptId: string | null;
  syncLock: string | null;
  faceId: string | null;
  signId: string | null;
  cardNo: string | null;
  imei: string | null;
  positionCard: string | null;
  namePinyin: string | null;
  namePinyinShort: string | null;
  otherFields: string | null;
  sourceIdCard: string | null;
  lastChangePasswordTime: string | null;
  needVerifyLastChangePassword: string;
  passwordAdminRestartStatus: string | null;
  admissionTime: string | null;
  oldUserName: string | null;
  hfWorkNum: string | null;
  workLevelStep: string | null;
  workLevelCode: string | null;
  workCategoryCode: string | null;
  workCategoryName: string | null;
  workLevelDesc: string | null;
  cbsUser: string | null;
  postId: string | null;
  tokenExpireTime: string | null;
  sourcePostId: string | null;
  thirdUserName: string | null;
  birthday: string | null;
  uuid: string | null;
  majorList: string[] | null;
  userType: string | null;
  userNation: string | null;
  userHighestDegree: string | null;
  empNo: string | null;
  workStatus: string | null;
  workStatusName: string | null;
  remark: string | null;
  hkPersonId: string | null;
  userNationName: string | null;
  userTypeName: string | null;
  postIdName: string | null;
  majorListName: string | null;
  userHighestDegreeName: string | null;
  mainDeptIdName: string | null;
  deptIdName: string[] | null;
}

export interface SysRoleDto {
  createTime: string | null;
  updateTime: string | null;
  delFlag: string;
  createBy: string | null;
  updateBy: string | null;
  tenantId: string;
  roleId: string;
  deptId: string | null;
  roleName: string;
  roleCode: string;
  roleDesc: string | null;
  sourceId: string | null;
  sourceFrom: string | null;
  flowType: string | null;
  canDelete: number;
  business: string[] | null;
  majorList: string[] | null;
  group: string | null;
}

export interface SysTenantDto {
  id: string;
  name: string;
  code: string;
  tenantDomain: string;
  subDomainPrefix: string;
  loginUrl: string;
  startTime: string;
  endTime: string;
  status: string;
  createBy: string;
  updateBy: string;
  freeStorage: number | null;
  freeSms: number | null;
  delFlag: string;
  createTime: string;
  updateTime: string;
  etlAgsl: boolean;
  resources: unknown | null;
  initFlag: boolean;
  isSyncSource: string;
  faceTotalUseCount: string;
  faceRemainCount: string;
  sourceOrgIds: unknown | null;
  sourceVersion: string | null;
  business: string[];
  freeStorageGb: number | null;
}

export interface MainCompanyDto {
  createTime: string | null;
  updateTime: string | null;
  delFlag: string;
  createBy: string | null;
  updateBy: string | null;
  tenantId: string;
  deptId: string;
  name: string;
  shortName: string | null;
  pyCode: string | null;
  deptCode: string;
  sortOrder: number;
  parentId: string;
  deptType: string;
  isContractor: string;
  isLabor: string;
  deptPerson: unknown | null;
  sourceFrom: string | null;
  sourceId: string | null;
  sourceParentId: string | null;
  socialCode: string | null;
  areaCode: string | null;
  territorialDeptId: string;
  lngLat: string | null;
  displayHide: boolean;
  cbsDetail: unknown | null;
  extra: unknown | null;
  uuid: string | null;
  headCount: number | null;
  manageDuty: string | null;
  tradeType: string | null;
  orgIndexCode: string | null;
}

/** 储罐作业信息 */
export interface TankWorkDto {
  applicant: string;
  applicantName: string;
  applyTime: string;
  applyUnit: string;
  applyUnitName: string;
  cbsWorkTrainList: unknown[] | null;
  createByName: string | null;
  createTime: string;
  curPhase: string;
  curPhaseName: string;
  endTime: string | null;
  extra: Record<string, unknown>;
  flowCaseId: string;
  id: string;
  otherFiles: string | null;
  otherFilesName: string | null;
  preEndTime: string;
  preStartTime: string;
  startTime: string | null;
  status: string;
  statusName: string;
  tankFlowId: string;
  tankId: string;
  tankMedium: string;
  tankName: string;
  tankType: string;
  tankTypeName: string;
  tankWorkType: string;
  tankWorkTypeName: string;
  updateByName: string | null;
  updateTime: string;
  workName: string;
  workNo: string;
  workStepList: unknown[] | null;
  workUnit: string[];
  workUnitName: string[];
}

export interface TankListPayloadDto {
  searchDeptId?: number;
  rangeTime?: [string, string];
  isAll?: 'Y' | 'N';
  keyword?: string;
  current?: number;
  size?: number;
  searchStartTime?: string;
  searchEndTime?: string;
}

export interface DeptTreeDto {
  label?: string;
  value?: number;
  children?: DeptTreeDto[];
}

export interface DictDto {
  label: string;
  value: string;
}

/** 储罐列表项 */
export interface TankListDto {
  code: string;
  createByName: string | null;
  id: string;
  isHazard: 'Y' | 'N';
  isHazardName: string;
  medium: string;
  name: string;
  tankType: string;
  tankTypeName: string;
  updateByName: string | null;
}

/** 储罐作业方式（作业流程） */
export interface TankWorkTypeDto {
  createByName: string | null;
  deptId: string | null;
  deptIdName: string | null;
  id: string;
  name: string;
  sort: number | null;
  stepList: unknown[] | null;
  tankWorkType: string;
  tankWorkTypeName: string;
  updateByName: string | null;
  updateTime: string;
  label: string;
  value: string;
}
