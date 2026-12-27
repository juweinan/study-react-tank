import { useEffect, useState } from 'react';
import { getTankPage } from '@/api';

import { INIT_SEARCH_QUERY_DATA, buildQueryPayload } from '../model';
import type { TankWorkDto } from '@/api/types';
import type { TankListSearchValues } from '../model';

export function useTankListPage() {
  const [loading, setLoading] = useState(false);

  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState(INIT_SEARCH_QUERY_DATA);
  const [tableData, setTableData] = useState<TankWorkDto[]>([]);

  const onSearch = (values: TankListSearchValues) => {
    setQuery((prev) => ({ ...prev, ...values, current: 1 }));
  };

  const onReset = () => {
    setQuery((prev) => ({ ...INIT_SEARCH_QUERY_DATA, pageSize: prev.pageSize }));
  };

  const onPageChange = (current: number, pageSize: number) => {
    setQuery((prev) => ({ ...prev, current, pageSize }));
  };

  /**
   * 思路：
   * 当 query 发生变化时，进入 effect 函数
   * 默认是没有被取消的，所以异步请求结束之后，可以将结果设置到 state 上
   * 如果在异步请求响应之前，发出多个请求参数不一致的请求，那么会多次进入这个 effect
   * 而 return 的方法，会在下一个 effect 执行前执行，所以前面的就会被取消，异步结果拿到之后发现被取消了，就不会设置结果
   * 只有最后一次同步的 effect 会拿到结果
   */
  useEffect(() => {
    let canceled = false;
    setLoading(true);
    getTankPage(buildQueryPayload(query))
      .then((result) => {
        if (canceled) return;
        const { records, total } = result.data;
        setTableData(records);
        setTotal(total);
      })
      .catch(() => {})
      .finally(() => {
        if (canceled) return;
        setLoading(false);
      });
    return () => {
      canceled = true;
    };
  }, [query]);

  return { loading, total, query, tableData, onSearch, onReset, onPageChange };
}
