import { useEffect, useState } from 'react';
import { getDeptTree } from '@/api';
import type { DeptTreeDto } from '~/api/types';

export function useDeptTree() {
  const [deptTree, setDeptTree] = useState<DeptTreeDto[]>([]);

  useEffect(() => {
    const getDeptTreeData = async () => {
      try {
        const result = await getDeptTree({ isContractor: 'N' });
        setDeptTree(result.data);
      } catch {
        // 请求错误已由请求层统一提示
      }
    };
    getDeptTreeData();
  }, []);

  return { deptTree };
}
