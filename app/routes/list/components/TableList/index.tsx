import { useRef, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Button, Table, Pagination } from 'antd';
import type { TankWorkDto, PageDataDto } from '@/api/types';
import { getTableColumns } from './table.columns';

interface TableListProps {
  loading: boolean;
  dataSource: TankWorkDto[];
  pageData: PageDataDto;
  onPageChange: (page: number, pageSize: number) => void;
}

export function TableList(props: TableListProps) {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const tableColumns = useMemo(
    () =>
      getTableColumns({
        onDetail: (record: TankWorkDto) => {
          navigate(`/edit?pageType=detail&id=${record.id}`);
        },
        onEdit: (record: TankWorkDto) => {
          navigate(`/edit?pageType=edit&id=${record.id}`);
        },
        onReapply: (record: TankWorkDto) => {
          navigate(`/edit?pageType=reapply&id=${record.id}`);
        },
      }),
    [navigate],
  );

  const onCreate = () => {
    navigate(`/edit?pageType=create`);
  };

  return (
    <>
      <div>
        <Button type='primary' className='my-4' onClick={onCreate}>
          新增
        </Button>
      </div>

      {/* 表格部分 */}
      <div ref={tableContainerRef} className='flex-1 overflow-auto'>
        <Table
          rowKey='id'
          bordered
          loading={props.loading}
          tableLayout='auto'
          scroll={{ x: 'max-content' }}
          sticky={{ getContainer: () => tableContainerRef.current! }}
          pagination={false}
          dataSource={props.dataSource}
          columns={tableColumns}
        />
      </div>

      {/* 分页器 */}
      <div className='w-full flex justify-end mt-4'>
        <Pagination {...props.pageData} showSizeChanger onChange={props.onPageChange} />
      </div>
    </>
  );
}
