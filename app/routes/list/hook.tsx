import { getDeptTree } from '@/api';
import { useEffect, useState } from 'react';
import type { DeptTreeDto } from '~/api/types';

export function useLoadSearchOption() {
  const [deptTree, setDeptTree] = useState<DeptTreeDto[]>([]);

  const getDeptTreeData = async () => {
    const result = await getDeptTree({ isContractor: 'N' });
    setDeptTree(() => result.data);
  };

  useEffect(() => {
    getDeptTreeData();
  }, []);

  return { deptTree };
}
