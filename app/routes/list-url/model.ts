import dayjs from 'dayjs';

import { INIT_SEARCH_QUERY_DATA, buildQueryPayload } from '../list/model';
import type { TankListSearchValues, TankListQuery } from '../list/model';

export { INIT_SEARCH_QUERY_DATA, buildQueryPayload };
export type { TankListSearchValues, TankListQuery };

const FORMAT = 'YYYY-MM-DD HH:mm:ss';

/**
 * URL => 查询参数
 * 首先要考虑第一次进入的情况，所有的查询参数都是空的，所以要通过默认值来设置 query
 * 这里的 query 并不是直接传递个接口的，所以时间方面都是 dayjs 类型的数据
 */
export function parseQuery(searchParams: URLSearchParams): TankListQuery {
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  return {
    searchDeptId: Number(searchParams.get('searchDeptId')) || undefined,
    rangeTime: start || end ? [start ? dayjs(start) : null, end ? dayjs(end) : null] : undefined,
    isAll: (searchParams.get('isAll') as 'Y' | 'N' | null) ?? INIT_SEARCH_QUERY_DATA.isAll,
    keyword: searchParams.get('keyword') || '',
    current: Number(searchParams.get('current')) || INIT_SEARCH_QUERY_DATA.current,
    pageSize: Number(searchParams.get('pageSize')) || INIT_SEARCH_QUERY_DATA.pageSize,
  };
}

/**
 * 查询参数 => URL Params
 * 所有的参数类型都要替换成字符串
 */
export function serializeQuery(query: TankListQuery): URLSearchParams {
  const params = new URLSearchParams();

  query.searchDeptId && params.set('searchDeptId', String(query.searchDeptId));
  query.rangeTime?.[0] && params.set('start', query.rangeTime[0].format(FORMAT));
  query.rangeTime?.[1] && params.set('end', query.rangeTime[1].format(FORMAT));
  query.isAll && params.set('isAll', String(query.isAll));
  query.keyword && params.set('keyword', String(query.keyword));
  params.set('current', String(query.current));
  params.set('pageSize', String(query.pageSize));

  return params;
}
