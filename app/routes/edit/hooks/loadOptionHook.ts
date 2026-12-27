import { useState, useEffect } from 'react';

import { useDeptTree } from '@/hooks/useDeptTree';
import { getTankList, getDictListByType, getDeptTree, getTankWorkType, getCheckList } from '@/api';

import type { TankListDto, DictDto, DeptTreeDto, TankWorkTypeDto, ChecklistDto } from '@/api/types';

export interface FormOptions {
  tankNameList: TankListDto[];
  tankTypeList: DictDto[];
  tankWorkList: TankWorkTypeDto[];
  workUnitDeptTree: DeptTreeDto[];
  checkList: ChecklistDto[];
  tankPhaseTypeOptions: DictDto[];
}

const INIT_FORM_OPTIONS: FormOptions = {
  tankNameList: [],
  tankTypeList: [],
  tankWorkList: [],
  workUnitDeptTree: [],
  checkList: [],
  tankPhaseTypeOptions: [],
};

/**
 * 储罐表单所有选项数据
 * @returns
 */
export function useLoadFormOption() {
  // 申请单位
  const { deptTree } = useDeptTree();
  const [options, setOptions] = useState<FormOptions>(INIT_FORM_OPTIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        // 各项并行加载；单项失败时保留默认空值，错误提示由请求层统一负责
        const [tankNameRes, tankTypeRes, tankWorkRes, workUnitRes, checkListRes, phaseTypeRes] =
          await Promise.allSettled([
            getTankList(),
            getDictListByType('tank_type'),
            getTankWorkType(),
            getDeptTree({
              deptTypes: 'company',
              isContractor: 'Y',
              withParent: true,
            }),
            getCheckList({ isEnable: 'Y' }),
            getDictListByType('tank_phase_type'),
          ]);

        setOptions({
          tankNameList:
            tankNameRes.status === 'fulfilled'
              ? tankNameRes.value.data.map((item: TankListDto) => ({
                  label: `${item.name}-${item.code}`,
                  value: item.id,
                  ...item,
                }))
              : [],
          tankTypeList: tankTypeRes.status === 'fulfilled' ? tankTypeRes.value.data : [],
          tankWorkList:
            tankWorkRes.status === 'fulfilled'
              ? tankWorkRes.value.data.map((item: TankWorkTypeDto) => ({
                  ...item,
                  label: item.tankWorkTypeName,
                  value: item.id,
                }))
              : [],
          workUnitDeptTree: workUnitRes.status === 'fulfilled' ? workUnitRes.value.data : [],
          checkList: checkListRes.status === 'fulfilled' ? checkListRes.value.data : [],
          tankPhaseTypeOptions: phaseTypeRes.status === 'fulfilled' ? phaseTypeRes.value.data : [],
        });
      } finally {
        setLoading(false);
      }
    };

    loadOptions();
  }, []);

  return { deptTree, loading, ...options };
}
