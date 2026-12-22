import { useState, useEffect } from 'react';

import { useLoadSearchOption } from '@/routes/list/hook';
import { getTankList, getDictListByType, getDeptTree, getTankWorkType, getCheckList } from '@/api';

import type {
  TankListDto,
  DictDto,
  DeptTreeDto,
  TankWorkTypeDto,
  TankWorkStepDto,
  TankWorkStepItemDto,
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

  useEffect(() => {
    getTankNameList();
    getTankTypeList();
    getTankWorkList();
    getWorkUnitDeptTreeData();
    getCheckListData();
  }, []);

  return { deptTree, tankNameList, tankTypeList, tankWorkList, workUnitDeptTree, checkList };
}

/**
 * 初始化流程步骤数据
 * @param stepList
 * @returns
 */
export function useInitStepList(stepList: TankWorkStepDto[]): TankWorkStepGroupDto[] {
  if (!stepList || stepList.length === 0) return [];
  const steps: TankWorkStepDto[] = JSON.parse(JSON.stringify(stepList));
  const initData: TankWorkStepGroupDto[] = [];
  steps.forEach((step) => {
    const {
      phaseType,
      phaseTypeName,
      id: stepId,
      checklistIdName,
      checklistName,
      checklistId,
      trainConfigInfo,
      ticketTypes,
      workTrainList,
      ...rest
    } = step;
    const children: TankWorkStepItemDto = {
      ...rest,
      id: undefined,
      stepId,
      checklistId,
      checklistIdName: {
        name: checklistName || checklistIdName,
        id: checklistId,
      },
      checklistName,
      trainConfigInfo,
      ticketTypes: trainConfigInfo
        ? [...new Set(trainConfigInfo?.map((train) => train.ticketType) ?? [])]
        : ticketTypes,
      workTrainList: trainConfigInfo
        ? (trainConfigInfo?.map((trainConfig) => {
            return {
              ...trainConfig,
              trainConfigId: trainConfig.id,
              id: undefined,
            };
          }) ?? [])
        : (workTrainList?.map((train) => {
            return {
              ...train,
              trainConfigId: train.id,
              id: undefined,
            };
          }) ?? []),
    };
    const findData = initData.find((item) => item.phaseType === phaseType);
    if (findData) {
      findData.children.push(children);
    } else {
      initData.push({
        phaseType,
        phaseTypeName,
        children: [children],
      });
    }
  });
  // 对initData里面的children根据sort进行排序
  initData.forEach((item) => {
    item.children.sort((a, b) => a.sort - b.sort);
  });
  console.log(initData);
  return initData;
}
