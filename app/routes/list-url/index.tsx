import { Card } from 'antd';
import { Logout } from '@/routes/login/logout';

import { SearchForm } from './components/SearchForm';
import { TableList } from '../list/components/TableList';
import type { Route } from './+types/index';
import {
  buildQueryPayload,
  INIT_SEARCH_QUERY_DATA,
  parseQuery,
  serializeQuery,
  type TankListSearchValues,
} from './model';
import { getTankPage } from '~/api';
import { useNavigation, useSearchParams } from 'react-router';

export function meta() {
  return [{ title: '列表 URL 版' }];
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const query = parseQuery(new URL(request.url).searchParams);
  try {
    const result = await getTankPage(buildQueryPayload(query));
    return { query, tableData: result.data.records, total: result.data.total };
  } catch {
    return { query, tableData: [], total: 0 };
  }
}

export default function ListUrlPage({ loaderData }: Route.ComponentProps) {
  const { query, tableData, total } = loaderData;
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  const onSearch = (values: TankListSearchValues) => {
    setSearchParams(serializeQuery({ ...query, ...values, current: 1 }));
  };

  const onReset = () => {
    setSearchParams(serializeQuery({ ...INIT_SEARCH_QUERY_DATA, pageSize: query.pageSize }));
  };

  const onPageChange = (current: number, pageSize: number) => {
    // 切换分页通常不增加历史记录
    setSearchParams(serializeQuery({ ...query, current, pageSize }), { replace: true });
  };

  return (
    <div className='w-full h-full bg-[#f8f8f8] p-2'>
      <Card
        className='w-full h-full'
        styles={{
          body: {
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* 搜索部分 */}
        <SearchForm query={query} onSearch={onSearch} onReset={onReset} />

        {/* 表格部分 */}
        <TableList
          loading={loading}
          dataSource={tableData}
          pageData={{ total, current: query.current, pageSize: query.pageSize }}
          onPageChange={onPageChange}
        />

        <Logout />
      </Card>
    </div>
  );
}
