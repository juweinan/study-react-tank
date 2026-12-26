import type { TRAIN_TYPE_ENUM } from './enum';

/** 接口响应体 */
export interface ResponseDto<T> {
  code: number;
  data: T;
  msg: string;
}

/** 分页列表接口响应体 */
export interface ResponsePageDto<T> {
  code: number;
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
  cbsWorkTrainList: WorkTrainFormItemDto[];
  createByName: string | null;
  createTime: string;
  curPhase: string;
  curPhaseName: string;
  endTime: string | null;
  extra: Record<string, unknown>;
  flowCaseId: string;
  id: string;
  otherFiles: string | null;
  otherFilesName: SourceFileDto[] | null;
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
  workStepList: TankWorkStepGroupDto[] | null;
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

/** 储罐作业流程步骤 */
export interface TankWorkStepDto {
  id: string;
  tankFlowId: string;
  stepName: string;
  phaseType: string;
  phaseTypeName: string;
  trainConfig: string[];
  trainConfigInfo: TrainConfigInfoDto[];
  checklistId: string | null;
  checklistIdName: string | null;
  isAllowRemove: 'Y' | 'N';
  isAllowRemoveName: string;
  sort: number;
  createByName: string | null;
  updateByName: string | null;
  /** 以下字段为接口返回的扩展字段，部分场景可能不存在 */
  checklistName?: string | null;
  ticketTypes?: (string | null)[] | null;
  workTrainList?: WorkTrainDto[] | null;
}

/** 作业步骤关联的培训数据（接口原始数据） */
export interface WorkTrainDto {
  id: string;
  [key: string]: unknown;
}

/** 初始化后的作业步骤关联的培训数据 */
export type WorkTrainFormItemDto = Omit<TrainConfigInfoDto, 'id'> & { id: undefined; trainConfigId: string };

/**
 * 初始化后的作业步骤项（表单表格行数据）
 * 手动新增的行只有 phaseType、phaseTypeName、ticketTypes、workTrainList 等字段，
 * 接口返回的其余字段在新增行中不存在，因此除阶段相关字段外均为可选
 */
export type TankWorkStepGroupDto = Partial<
  Omit<TankWorkStepDto, 'id' | 'phaseType' | 'phaseTypeName' | 'checklistName' | 'ticketTypes' | 'workTrainList'>
> & {
  /** 手动新增行的唯一标识，主要用于批量删除时匹配 */
  _id?: number;
  /** 表格行主键，由表单/表格重新生成 */
  id?: undefined;
  /** 接口原始步骤 id，手动新增的行不存在 */
  stepId?: string;
  phaseType: string;
  phaseTypeName: string;
  /** 检查表名称（取自接口的 checklistIdName） */
  checklistName?: string | null;
  /** 特殊作业类型 */
  ticketTypes?: (string | null)[];
  ticketTypesName?: (string | null)[];
  /** 关联的培训配置 */
  workTrainList?: WorkTrainFormItemDto[];
  isEditable?: boolean;
};

/** 作业步骤关联的培训配置 */
export interface TrainConfigInfoDto {
  id: string;
  name: string;
  trainType: string;
  trainTypeName: string;
  ticketType: string | null;
  ticketTypeName: string | null;
  description: string | null;
  reason: string | null;
  sourceFile: string;
  fileType: string;
  createByName: string | null;
  updateByName: string | null;
  updateTime: string;
  convertFileId: string | null;
  convertStatus: string | null;
  convertStatusName: string | null;
  convertDuration: string | number | null;
  sourceFileName: SourceFileDto;
  trainConfigId: string;
}

/** 源文件信息 */
export interface SourceFileDto {
  createTime: string;
  updateTime: string;
  delFlag: string;
  createBy: string | null;
  updateBy: string | null;
  tenantId: string;
  id: string;
  fileName: string;
  original: string;
  bucketName: string;
  type: string;
  fileSize: string;
  version: string;
  officeHistory: unknown | null;
  isShare: string;
  tag: string | null;
  isTemp: boolean;
  isPreSign: boolean;
  convertInfo: unknown | null;
  uuid: string;
}

export interface TrainConfigListPayload {
  ticketType?: string;
  keyword?: string;
  trainType?: string;
  current?: number;
  size?: number;
}

/** 培训配置列表项（字段与 TrainConfigInfoDto 一致） */
export interface TrainConfigListDto extends TrainConfigInfoDto {}

/** 检查单列表项 */
export interface ChecklistDto {
  createByName: string | null;
  id: string;
  isEnable: 'Y' | 'N';
  isEnableName: string;
  itemCount: number | null;
  name: string;
  sort: number;
  updateByName: string | null;
  updateTime: string;
}

export interface TrainModalPropDto {
  rowIds?: string[];
  trainType?: TRAIN_TYPE_ENUM;
  index?: number;
}

export interface PageDataDto {
  current: number;
  pageSize: number;
  total: number;
}
