import type { Dayjs } from 'dayjs';
import type { TankWorkDto, DictDto, TankWorkStepDto, TankWorkStepGroupDto } from '@/api/types';

export type EditPageType = 'create' | 'detail' | 'edit' | 'reapply';

export const PAGE_TITLE_WITH_TYPE: Record<EditPageType, string> = {
  create: '新增',
  detail: '详情',
  edit: '编辑',
  reapply: '重新申请',
};

/** 表单渲染的所有字段名 */
export const FORM_FIELD_NAMES = [
  'applyUnit', // 申请单位
  'applicantName', // 申请人
  'tankId', // 储罐名称
  'workName', // 项目名称
  'tankMedium', // 介质
  'tankType', // 储罐类型
  'tankFlowId', // 储罐作业方式
  'workUnit', // 施工单位
  'preStartTime', // 项目预计开始时间
  'preEndTime', // 项目预计结束时间
] as const satisfies readonly (keyof TankWorkDto)[];

export type TankFormField = (typeof FORM_FIELD_NAMES)[number];

/** 表单字段的值（时间字段在表单中是 Dayjs） */
export type TankFormValues = Omit<Pick<TankWorkDto, TankFormField>, 'preStartTime' | 'preEndTime'> & {
  preStartTime?: Dayjs;
  preEndTime?: Dayjs;
};

/** 非表单字段（步骤、培训、附件等） */
export type TankExtraFormData = Partial<Omit<TankWorkDto, TankFormField>>;

/** 从完整详情数据中剔除表单字段，得到 extraFormData 部分 */
export function getExtraFormData(data: Partial<TankWorkDto>): TankExtraFormData {
  const extra: Record<string, unknown> = { ...data };
  FORM_FIELD_NAMES.forEach((field) => {
    delete extra[field];
  });
  return extra as TankExtraFormData;
}

/**
 * 初始化流程步骤数据
 * @param stepList
 * @returns
 */
export function formatStepList(source: TankWorkStepDto[], tankPhaseTypeOptions: DictDto[]): TankWorkStepGroupDto[] {
  const stepList = formatterWorkStepList(source);

  // 按照期望的 phaseType 顺序排序，未命中的放到末尾
  const order = tankPhaseTypeOptions.map((item) => item.value);
  const orderMap = new Map(order.map((v, i) => [v, i]));

  // 使用带原始索引的稳定排序，确保同一 phase 内保持原有顺序
  const toSort = (value?: number) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER;
  };

  const annotated = stepList.map((item, idx) => ({ item, idx }));
  annotated.sort((a, b) => {
    // 优先按 sort 字段从小到大排序；如果不存在或无法解析为数字，则视为最大值（排到最后）
    const sa = toSort(a.item.sort);
    const sb = toSort(b.item.sort);
    if (sa !== sb) return sa - sb;

    // sort 相等时再按 phaseType 的自定义顺序排序
    const ai = orderMap.has(a.item.phaseType) ? (orderMap.get(a.item.phaseType) as number) : order.length;
    const bi = orderMap.has(b.item.phaseType) ? (orderMap.get(b.item.phaseType) as number) : order.length;
    if (ai !== bi) return ai - bi;

    // 最后回退到原始索引以保证排序稳定性
    return a.idx - b.idx;
  });

  // 赋值到响应式表格数据（创建新对象以避免引用问题）
  return annotated.map(({ item }) => ({ ...item }));
}

/**
 * 格式化接口返回的数据
 * @param data
 * @returns
 */
export function formatterWorkStepList(data: TankWorkStepDto[]): TankWorkStepGroupDto[] {
  return (
    data?.map((item) => {
      const { id: stepId, checklistIdName: checklistName, trainConfigInfo } = item;
      return {
        ...item,
        id: undefined,
        stepId,
        checklistName,
        ticketTypes: [...new Set(trainConfigInfo?.map((train) => train.ticketType) ?? [])],
        workTrainList:
          trainConfigInfo?.map((trainConfig) => {
            return {
              ...trainConfig,
              trainConfigId: trainConfig.id,
              id: undefined,
            };
          }) ?? [],
      };
    }) || []
  );
}
