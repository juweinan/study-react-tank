import { Card } from 'antd';
import { Logout } from '@/routes/login/logout';

import { SearchForm } from './components/SearchForm';
import { TableList } from './components/TableList';
import { useTankListPage } from './hooks/pageHook';

export function meta() {
  return [{ title: '列表' }];
}

export default function ListPage() {
  const { loading, total, query, tableData, onSearch, onReset, onPageChange } = useTankListPage();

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
        <SearchForm onSearch={onSearch} onReset={onReset} />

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
