import { useEffect, useRef } from 'react';
import { Row, Col, Form, TreeSelect, DatePicker, Select, Input, Button } from 'antd';
import type { FormInstance } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';

import { useLoadDeptTree } from '@/routes/list/hooks/loadDeptTreeHook';
import { INIT_SEARCH_QUERY_DATA } from '../model';
import type { TankListQuery, TankListSearchValues } from '../model';

interface SearchFormProps {
  query: TankListQuery;
  onSearch: (values: TankListSearchValues) => void;
  onReset: () => void;
}

const queryToFormValues = (query: TankListQuery) => {
  return {
    searchDeptId: query.searchDeptId,
    rangeTime: query.rangeTime,
    isAll: query.isAll,
    keyword: query.keyword,
  };
};

export function SearchForm(actions: SearchFormProps) {
  const searchFormRef = useRef<FormInstance>(null);
  const { deptTree } = useLoadDeptTree();

  const onReset = () => {
    searchFormRef.current?.setFieldsValue(queryToFormValues(INIT_SEARCH_QUERY_DATA));
    actions.onReset();
  };

  const [startTime, endTime] = actions.query.rangeTime ?? [];
  // 页面刷新时，会根据 URL 获取 query，这时候监听 query 的变化，设置页面的查询表单
  useEffect(() => {
    searchFormRef.current?.setFieldsValue(queryToFormValues(actions.query));
  }, [
    actions.query.searchDeptId,
    startTime?.valueOf(),
    endTime?.valueOf(),
    actions.query.isAll,
    actions.query.keyword,
  ]);

  return (
    <Form ref={searchFormRef} initialValues={queryToFormValues(actions.query)} onFinish={actions.onSearch}>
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
