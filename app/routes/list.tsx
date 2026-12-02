import { useState, useEffect } from 'react';
import type { Route } from './+types/list';
import { Form, Table, Card, Row, Col, TreeSelect, Select, DatePicker, Input, Button } from 'antd';
import type { TableColumnsType } from 'antd';

export function meta(_: Route.MetaArgs) {
  return [{ title: '储罐作业' }, { name: 'description', content: '储罐作业 React 版本' }];
}

interface DataType {
  key: React.Key;
  name: string;
  age: number;
  address: string;
}

const columns: TableColumnsType<DataType> = [
  {
    title: 'Name',
    dataIndex: 'name',
    width: 150,
  },
  {
    title: 'Age',
    dataIndex: 'age',
    width: 150,
  },
  {
    title: 'Address',
    dataIndex: 'address',
  },
];

const dataSource = Array.from({ length: 100 }).map<DataType>((_, i) => ({
  key: i,
  name: `Edward King ${i}`,
  age: 32,
  address: `London, Park Lane no. ${i}`,
}));

export default function ListPage() {
  return (
    <section className='w-full h-full grid grid-rows-[auto_1fr] gap-4 overflow-hidden'>
      {/* 查询表单 */}
      <Card variant='borderless'>
        <Form name='basic' initialValues={{ remember: true }} autoComplete='off'>
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item label={null} name='username'>
                <TreeSelect placeholder='请选择部门' />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='password'>
                <DatePicker.RangePicker showTime placeholder={['项目预计开始时间', '项目预计结束时间']} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='username'>
                <Select placeholder='请选择项目类型' />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label={null} name='username'>
                <Input placeholder='请输入关键词' />
              </Form.Item>
            </Col>
            <Col span={6} offset={18}>
              <Form.Item label={null} className='text-right'>
                <Button className='mr-2' htmlType='reset'>
                  重置
                </Button>
                <Button type='primary' htmlType='submit'>
                  提交
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 表格 */}
      <Card className='list-table-card w-full h-full min-h-0' variant='borderless'>
        <Table<DataType>
          className='list-table w-full h-full'
          columns={columns}
          dataSource={dataSource}
          pagination={{ pageSize: 20 }}
          scroll={{ y: 1 }}
        />
      </Card>
    </section>
  );
}
