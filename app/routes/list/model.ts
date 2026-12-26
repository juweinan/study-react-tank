import type { TankListPayloadDto, PageDataDto } from '@/api/types';

export const SEARCH_INIT_FORM_DATA: TankListPayloadDto = {
  searchDeptId: undefined,
  rangeTime: undefined,
  isAll: 'N',
  keyword: '',
};

export const PAGE_INIT_DATA: PageDataDto = {
  current: 1,
  pageSize: 20,
  total: 0,
};
