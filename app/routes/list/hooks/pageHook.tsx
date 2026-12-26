import { useEffect, useRef, useState } from 'react';
import { useImmer } from 'use-immer';
import dayjs from 'dayjs';
import { getTankPage } from '@/api';

import type { PageDataDto, TankListPayloadDto, TankWorkDto } from '@/api/types';
import { SEARCH_INIT_FORM_DATA, PAGE_INIT_DATA } from '../model';

export function useTankListPage() {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<TankWorkDto[]>([]);
  const [pageData, setPageData] = useImmer<PageDataDto>(PAGE_INIT_DATA);
  const lastSearchPayload = useRef<TankListPayloadDto>({});

  const onSearch = async (payload: TankListPayloadDto, current?: number, size: number = pageData.pageSize) => {
    try {
      setLoading(() => true);
      lastSearchPayload.current = { ...payload };
      const [searchStartTime, searchEndTime] = payload.rangeTime || [];
      const result = await getTankPage({
        ...payload,
        current: current || 1,
        size,
        rangeTime: undefined,
        searchStartTime: searchStartTime ? dayjs(searchStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
        searchEndTime: searchEndTime ? dayjs(searchEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
      });
      const { records, total } = result.data;
      setTableData(() => records);
      setPageData((draft) => {
        draft.total = total;
        draft.current = current || 1;
        draft.pageSize = size;
      });
      setLoading(() => false);
    } catch (error) {
      setLoading(() => false);
    }
  };

  const onReset = async () => {
    if (pageData.current === 1) {
      onSearch(SEARCH_INIT_FORM_DATA);
    } else {
      onPageChange(1, pageData.pageSize);
    }
  };

  const onPageChange = async (page: number, pageSize: number) => {
    onSearch(lastSearchPayload.current, page, pageSize);
    setPageData((draft) => {
      draft.current = page;
      draft.pageSize = pageSize;
    });
  };

  useEffect(() => {
    onReset();
  }, []);

  return { loading, tableData, pageData, onSearch, onReset, onPageChange };
}
