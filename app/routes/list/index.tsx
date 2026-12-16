import { useEffect, useRef, useState } from 'react';
import { Row, Col, Card, Form, Cascader, DatePicker, Select, Input, Button, Table } from 'antd';
import type { FormInstance } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { getTankList } from '@/api';
import type { TankListPayloadDto, TankWorkDto } from '@/api/types';
import tableColumns from './table.columns.data';

export function meta() {
  return [{ title: '列表' }];
}

export default function ListPage() {
  const searchFormRef = useRef<FormInstance>(null);
  const [tableData, setTableData] = useState<TankWorkDto[]>([]);

  const onSearch = async (payload: TankListPayloadDto) => {
    console.log(payload);
    // const result = await getTankList(payload);
    // setTableData(() => result.data.records);
  };

  useEffect(() => {
    console.log(searchFormRef.current?.getFieldsValue(true));
    // searchFormRef.current.getFieldsValue(true)
    // onSearch();
  }, []);

  return (
    <div className='w-full h-full bg-[#f8f8f8] p-2'>
      <Card className='w-full h-full'>
        {/* 搜索部分 */}
        <Form ref={searchFormRef} onFinish={onSearch}>
          <Row gutter={7}>
            <Col span={6}>
              <Form.Item label={null} name='searchDeptId'>
                <Cascader options={[]} allowClear placeholder='请选择部门' />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='rangeTime'>
                <DatePicker.RangePicker showTime allowClear placeholder={['项目预计开始时间', '项目预计结束时间']} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='isAll'>
                <Select allowClear options={[]} placeholder='请选择项目范围' />
              </Form.Item>
            </Col>
            <Col span={6}>
              {' '}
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
        {/* 表格部分 */}
        <Button type='primary'>新增</Button>
        <Table bordered pagination={{}} dataSource={tableData} columns={tableColumns} />
      </Card>
    </div>
  );
}
