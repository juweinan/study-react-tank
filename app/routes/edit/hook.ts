import { useState, useEffect } from 'react';

import { useLoadSearchOption } from '@/routes/list/hook';
import { getTankList, getDictListByType, getDeptTree, getTankWorkType, getCheckList } from '@/api';

import type {
  TankListDto,
  DictDto,
  DeptTreeDto,
  TankWorkTypeDto,
  TankWorkStepDto,
  TankWorkStepGroupDto,
  ChecklistDto,
} from '@/api/types';

/**
 * 储罐表单所有选项数据
 * @returns
 */
export function useLoadFormOption() {
  // 申请单位
  const { deptTree } = useLoadSearchOption();

  // 储罐名称
  const [tankNameList, setNameTankList] = useState<TankListDto[]>([]);
  const getTankNameList = async () => {
    const result = await getTankList();
    const tankNameList = result.data.map((item: TankListDto) => ({
      label: `${item.name}-${item.code}`,
      value: item.id,
      ...item,
    }));
    setNameTankList(tankNameList);
  };

  // 储罐类型
  const [tankTypeList, setTankTypeList] = useState<DictDto[]>([]);
  const getTankTypeList = async () => {
    const result = await getDictListByType('tank_type');
    setTankTypeList(result.data);
  };

  // 储罐作业方式
  const [tankWorkList, setTankWorkList] = useState<TankWorkTypeDto[]>([]);
  const getTankWorkList = async () => {
    const result = await getTankWorkType();
    setTankWorkList(
      result.data.map((item: TankWorkTypeDto) => ({
        ...item,
        label: item.tankWorkTypeName,
        value: item.id,
      })),
    );
  };

  // 施工单位
  const [workUnitDeptTree, setWorkUnitDeptTree] = useState<DeptTreeDto[]>([]);
  const getWorkUnitDeptTreeData = async () => {
    const result = await getDeptTree({
      deptTypes: 'company',
      isContractor: 'Y',
      withParent: true,
    });
    setWorkUnitDeptTree(() => result.data);
  };

  // 检查表
  const [checkList, setCheckList] = useState<ChecklistDto[]>([]);
  const getCheckListData = async () => {
    const result = await getCheckList({ isEnable: 'Y' });
    setCheckList(() => result.data);
  };

  const [tankPhaseTypeOptions, setTankPhaseTypeOptions] = useState<DictDto[]>([]);
  const getTankPhaseTypeData = async () => {
    const result = await getDictListByType('tank_phase_type');
    setTankPhaseTypeOptions(result.data);
  };

  useEffect(() => {
    getTankNameList();
    getTankTypeList();
    getTankWorkList();
    getWorkUnitDeptTreeData();
    getCheckListData();
    getTankPhaseTypeData();
  }, []);

  return { deptTree, tankNameList, tankTypeList, tankWorkList, tankPhaseTypeOptions, workUnitDeptTree, checkList };
}

/**
 * 初始化流程步骤数据
 * @param stepList
 * @returns
 */
export function useInitStepList(source: TankWorkStepDto[], tankPhaseTypeOptions: DictDto[]): TankWorkStepGroupDto[] {
  const stepList = formatterWorkStepList(source);
  // 若传入不是数组，则清空表格数据
  if (!Array.isArray(stepList)) {
    return [];
  }

  // 按照期望的 phaseType 顺序排序，未命中的放到末尾
  const order = tankPhaseTypeOptions.map((item) => item.value);
  const orderMap = new Map(order.map((v, i) => [v, i]));

  // 使用带原始索引的稳定排序，确保同一 phase 内保持原有顺序
  const annotated = stepList.map((item, idx) => ({ item, idx }));
  annotated.sort((a, b) => {
    // 优先按 sort 字段从小到大排序；如果不存在或无法解析为数字，则视为最大值（排到最后）
    // sort 字段已确认为数字，直接比较
    const sa = Number(a.item.sort);
    const sb = Number(b.item.sort);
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
