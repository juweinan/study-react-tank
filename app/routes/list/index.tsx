import { useEffect, useRef, useState, useMemo } from 'react';
import { useImmer } from 'use-immer';
import { useNavigate } from 'react-router';

import { Row, Col, Card, Form, TreeSelect, DatePicker, Select, Input, Button, Table, Pagination } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Logout } from '@/routes/login/logout';

import { getTankPage } from '@/api';
import type { TankListPayloadDto, TankWorkDto } from '@/api/types';
import type { FormInstance } from 'antd';
import { useLoadSearchOption } from './hook';
import { getTableColumns } from './table.columns';

const initPageData = {
  current: 1,
  pageSize: 20,
  total: 0,
};

export function meta() {
  return [{ title: '列表' }];
}

export default function ListPage() {
  const searchFormRef = useRef<FormInstance>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<TankWorkDto[]>([]);
  const [pageData, setPageData] = useImmer<{ current: number; pageSize: number; total: number }>(initPageData);

  const { deptTree } = useLoadSearchOption();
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

  const onSearch = async (payload: TankListPayloadDto) => {
    try {
      setLoading(() => true);
      const { current, pageSize: size } = pageData;
      const result = await getTankPage({ ...payload, current, size });
      const { records, total } = result.data;
      setTableData(() => records);
      setPageData((draft) => {
        draft.total = total;
      });
      setLoading(() => false);
    } catch (error) {
      setLoading(() => false);
    }
  };

  const onPageChange = async (page: number, pageSize: number) => {
    setPageData((draft) => {
      draft.current = page;
      draft.pageSize = pageSize;
    });
  };

  useEffect(() => {
    const searchPayload = searchFormRef.current?.getFieldsValue(true);
    onSearch(searchPayload);
  }, [pageData]);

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
        <Form ref={searchFormRef} onFinish={onSearch}>
          <Row gutter={7}>
            <Col span={6}>
              <Form.Item label={null} name='searchDeptId'>
                <TreeSelect allowClear treeData={deptTree} placeholder='请选择部门' />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='rangeTime'>
                <DatePicker.RangePicker showTime allowClear placeholder={['项目预计开始时间', '项目预计结束时间']} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='isAll' initialValue='N'>
                <Select
                  allowClear
                  options={[
                    { label: '我的项目申请', value: 'N' },
                    { label: '全部项目申请', value: 'Y' },
                  ]}
                  placeholder='请选择'
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='keyword'>
                <Input allowClear placeholder='请输入关键词' />
              </Form.Item>
            </Col>
          </Row>

          <div className='w-full flex justify-end gap-2'>
            <Button icon={<ReloadOutlined />}>重置</Button>
            <Button type='primary' htmlType='submit' icon={<SearchOutlined />}>
              查询
            </Button>
          </div>
        </Form>

        <div>
          <Button type='primary' className='my-4' onClick={onCreate}>
            新增
          </Button>
        </div>

        {/* 表格部分 */}
        <div ref={tableContainerRef} className='flex-1 overflow-auto'>
          <Table
            bordered
            loading={loading}
            tableLayout='auto'
            scroll={{ x: 'max-content' }}
            sticky={{ getContainer: () => tableContainerRef.current! }}
            pagination={false}
            dataSource={tableData}
            columns={tableColumns}
          />
        </div>

        {/* 分页器 */}
        <div className='w-full flex justify-end mt-4'>
          <Pagination {...pageData} showSizeChanger onChange={onPageChange} />
        </div>

        <Logout />
      </Card>
    </div>
  );
}
