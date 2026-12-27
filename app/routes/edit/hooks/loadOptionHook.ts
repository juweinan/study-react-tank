import { useState, useEffect } from 'react';

import { useLoadDeptTree } from '~/routes/list/hooks/loadDeptTreeHook';
import { getTankList, getDictListByType, getDeptTree, getTankWorkType, getCheckList } from '@/api';

import type { TankListDto, DictDto, DeptTreeDto, TankWorkTypeDto, ChecklistDto } from '@/api/types';

/**
 * 储罐表单所有选项数据
 * @returns
 */
export function useLoadFormOption() {
  // 申请单位
  const { deptTree } = useLoadDeptTree();

  // 储罐名称
  const [tankNameList, setNameTankList] = useState<TankListDto[]>([]);
  const getTankNameList = async () => {
    const result = await getTankList();
    const nameList = result.data.map((item: TankListDto) => ({
      label: `${item.name}-${item.code}`,
      value: item.id,
      ...item,
    }));
    setNameTankList(nameList);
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
