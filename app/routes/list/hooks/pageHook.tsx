import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { getTankPage } from '@/api';

import type { PageDataDto, TankListPayloadDto, TankWorkDto } from '@/api/types';
import { SEARCH_INIT_FORM_DATA, PAGE_INIT_DATA } from '../model';

export function useTankListPage() {
  const requestIdRef = useRef<number>(1);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<TankWorkDto[]>([]);
  const [pageData, setPageData] = useState<PageDataDto>(PAGE_INIT_DATA);
  const lastSearchPayloadRef = useRef<TankListPayloadDto>({});

  const onSearch = async (payload: TankListPayloadDto, current?: number, size: number = pageData.pageSize) => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(() => true);
      lastSearchPayloadRef.current = { ...payload };
      const [searchStartTime, searchEndTime] = payload.rangeTime || [];
      const result = await getTankPage({
        ...payload,
        current: current || 1,
        size,
        rangeTime: undefined,
        searchStartTime: searchStartTime ? dayjs(searchStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
        searchEndTime: searchEndTime ? dayjs(searchEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
      });
      if (requestId !== requestIdRef.current) return;
      const { records, total } = result.data;
      setTableData(() => records);
      setPageData({
        total,
        current: current || 1,
        pageSize: size,
      });
    } finally {
      requestId === requestIdRef.current && setLoading(() => false);
    }
  };

  const onReset = () => {
    onSearch(SEARCH_INIT_FORM_DATA);
  };

  const onPageChange = async (page: number, pageSize: number) => {
    onSearch(lastSearchPayloadRef.current, page, pageSize);
  };

  useEffect(() => {
    onSearch(SEARCH_INIT_FORM_DATA);
  }, []);

  return { loading, tableData, pageData, onSearch, onReset, onPageChange };
}
