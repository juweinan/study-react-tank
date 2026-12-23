import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { Card, Form, Input, Select, Button } from 'antd';
import type {} from 'antd';
import { useLoaderData } from '@/routes/login/hooks';
import { login, getUserInfo } from '@/api';
import type { LoginPayloadDto, TenantDto } from '@/api/types';
import { useAuthStore } from '@/stores';
import { encryption } from '@/utils/encrypt';

export function meta() {
  return [{ title: '登录' }];
}

export default function LoginPage() {
  const tenantIdRef = useRef<number>(0);

  const navigate = useNavigate();
  const { tenants } = useLoaderData();
  const { configTenant, configToken, configUserInfo } = useAuthStore();

  const getUserInfoData = async () => {
    const result = await getUserInfo();
    configUserInfo(result.data);
  };

  const onTenantChange = (_: string, option?: TenantDto | TenantDto[]) => {
    tenantIdRef.current = (option as TenantDto)?.id ?? 0;
  };

  const onFinish = async (payload: LoginPayloadDto) => {
    const { tenantCode, ...restPayload } = payload;
    configTenant({ tenantId: tenantIdRef.current, tenantCode });
    const loginResult = await login(
      encryption({
        data: {
          ...restPayload,
          grant_type: 'password',
          scope: 'server',
          randomStr: 'blockPuzzle',
        },
        key: import.meta.env.VITE_PWD_ENC_KEY,
        param: ['password'],
      }),
    );
    configToken(loginResult.data.access_token);
    await getUserInfoData();
    navigate('/list');
  };
  const onFinishFailed = async () => {};

  return (
    <div className='login w-full h-full flex justify-center items-center'>
      <Card style={{ width: 400 }}>
        <Form name='basic' onFinish={onFinish} onFinishFailed={onFinishFailed} autoComplete='off'>
          <Form.Item label={null}>
            <h2 className='text-center'>登录</h2>
          </Form.Item>
          <Form.Item<LoginPayloadDto>
            name='tenantCode'
            label={null}
            rules={[{ required: true, message: '请选择租户信息!' }]}
          >
            <Select
              allowClear
              options={tenants}
              showSearch={{ optionFilterProp: 'name' }}
              fieldNames={{ label: 'name', value: 'code' }}
              placeholder='请选择租户信息'
              onChange={onTenantChange}
            />
          </Form.Item>
          <Form.Item<LoginPayloadDto>
            label={null}
            name='username'
            rules={[{ required: true, message: '请输入用户名!' }]}
          >
            <Input allowClear placeholder='请输入用户名' />
          </Form.Item>

          <Form.Item<LoginPayloadDto> label={null} name='password' rules={[{ required: true, message: '请输入密码!' }]}>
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
