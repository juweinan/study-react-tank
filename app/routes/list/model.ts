import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import type { TankListPayloadDto } from '@/api/types';

export interface TankListSearchValues {
  searchDeptId?: number;
  rangeTime?: [Dayjs | undefined | null, Dayjs | undefined | null] | undefined | null;
  isAll?: 'Y' | 'N';
  keyword?: string;
}

export interface TankListQuery extends TankListSearchValues {
  current: number;
  pageSize: number;
}

export const INIT_SEARCH_QUERY_DATA: TankListQuery = {
  searchDeptId: undefined,
  rangeTime: undefined,
  isAll: 'N',
  keyword: '',
  current: 1,
  pageSize: 20,
};

export function buildQueryPayload(query: TankListQuery): TankListPayloadDto {
  const { rangeTime, pageSize, ...restQuery } = query;
  const [start, end] = rangeTime ?? [];

  return {
    ...restQuery,
    size: pageSize,
    searchStartTime: start ? dayjs(start).startOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
    searchEndTime: end ? dayjs(end).endOf('day').format('YYYY-MM-DD HH:mm:ss') : '',
  };
}
