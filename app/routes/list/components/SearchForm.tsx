import { useRef } from 'react';

import { Row, Col, Form, TreeSelect, DatePicker, Select, Input, Button } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';

import type { TankListPayloadDto } from '@/api/types';
import type { FormInstance } from 'antd';
import { useLoadOption } from '../hooks/loadOptionHook';
import { SEARCH_INIT_FORM_DATA } from '../model';

interface SearchFormProps {
  onSearch: (payload: TankListPayloadDto, current?: number, size?: number) => void;
  onReset: () => void;
}

export function SearchForm(actions: SearchFormProps) {
  const searchFormRef = useRef<FormInstance>(null);
  const { deptTree } = useLoadOption();

  const onReset = () => {
    searchFormRef.current?.resetFields();
    actions.onReset();
  };

  return (
    <Form ref={searchFormRef} initialValues={SEARCH_INIT_FORM_DATA} onFinish={actions.onSearch}>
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
          <Form.Item label={null} name='isAll'>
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
        <Button icon={<ReloadOutlined />} onClick={onReset}>
          重置
        </Button>
        <Button type='primary' htmlType='submit' icon={<SearchOutlined />}>
          查询
        </Button>
      </div>
    </Form>
  );
}
