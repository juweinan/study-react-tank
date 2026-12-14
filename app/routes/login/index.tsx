import { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button } from 'antd';
import type { } from 'antd';
import { useLoaderData } from './hooks';

type FieldType = {
  username?: string;
  password?: string;
  tenantId?: string;
};

export function meta() {
  return [{ title: '登录' }];
}

export default function LoginPage() {
  const { tenants } = useLoaderData();

  const onFinish = (values: FieldType) => {
    console.log('Success:', values);
  };
  const onFinishFailed = () => { };

  return (
    <div className='w-full h-full flex justify-center items-center'>
      <Card style={{ width: 400 }}>
        <Form name='basic' onFinish={onFinish} onFinishFailed={onFinishFailed} autoComplete='off'>
          <Form.Item label={null}>
            <h2 className='text-center'>登录</h2>
          </Form.Item>
          <Form.Item<FieldType> name='tenantId' label={null} rules={[{ required: true, message: '请选择租户信息!' }]}>
            <Select
              allowClear
              options={tenants}
              showSearch={{ optionFilterProp: 'name' }}
              fieldNames={{ label: 'name', value: 'code' }}
              placeholder='请选择租户信息'
            />
          </Form.Item>
          <Form.Item<FieldType> label={null} name='username' rules={[{ required: true, message: '请输入用户名!' }]}>
            <Input allowClear placeholder='请输入用户名' />
          </Form.Item>

          <Form.Item<FieldType> label={null} name='password' rules={[{ required: true, message: '请输入密码!' }]}>
            <Input.Password allowClear placeholder='请输入密码' />
          </Form.Item>

          <Form.Item label={null}>
            <Button type='primary' htmlType='submit' className='w-full'>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
