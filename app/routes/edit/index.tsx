import { useState, useRef, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router';
import { Row, Col, Collapse, Form, Button, Input, Select, Space, Card, TreeSelect, Upload, DatePicker } from 'antd';
import type { FormInstance } from 'antd';
import type { TankListDto, TankWorkDto } from '@/api/types';
import { useLoadFormOption } from './hook';
import { useAuthStore } from '~/stores';
import dayjs from 'dayjs';

const pageTypeWithTitle = {
  detail: '详情',
  edit: '编辑',
  reapply: '重新申请',
};

export function meta() {
  return [{ title: '储罐作业' }];
}

export default function EditPage() {
  const formRef = useRef<FormInstance>(null);

  const [id, setId] = useState('');
  const [pageType, setPageType] = useState('');
  const { deptTree, tankNameList, tankTypeList, tankWorkList, workUnitDeptTree } = useLoadFormOption();

  const params = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { userInfo } = useAuthStore();

  const collapseProps = [
    {
      key: 'baseInfo',
      label: '项目基本信息',
      children: (
        <Row gutter={7}>
          <Col span={12}>
            <Form.Item<TankWorkDto>
              label='申请单位'
              name='applyUnit'
              rules={[{ required: true, message: '请选择申请单位' }]}
            >
              <TreeSelect allowClear disabled treeData={deptTree} placeholder='请选择申请单位' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item<TankWorkDto>
              label='申请人'
              name='applicant'
              rules={[{ required: true, message: '请选择申请人' }]}
            >
              <Input allowClear disabled placeholder='请填写申请人' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label='储罐名称' name='tankId' rules={[{ required: true, message: '请选择储罐名称' }]}>
              <Select
                allowClear
                options={tankNameList}
                placeholder='请选择储罐名称'
                onChange={(value, option) => onTankNameChange(value, option)}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label='项目名称' name='workName' rules={[{ required: true, message: '请输入项目名称' }]}>
              <Input allowClear placeholder='请输入项目名称' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label='介质' name='tankMedium' rules={[{ required: true, message: '请输入介质' }]}>
              <Input allowClear disabled placeholder='请输入介质' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label='储罐类型' name='tankType' rules={[{ required: true, message: '请选择储罐类型' }]}>
              <Select allowClear disabled options={tankTypeList} placeholder='请选择储罐类型' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label='储罐作业方式'
              name='tankWorkType'
              rules={[{ required: true, message: '请选择储罐作业方式' }]}
            >
              <Select
                allowClear
                options={tankWorkList}
                placeholder='请选择储罐作业方式'
                onChange={(value, option) => onTankWorkTypeChange(value, option)}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label='施工单位' name='workUnit' rules={[{ required: true, message: '请选择施工单位' }]}>
              <TreeSelect allowClear multiple treeData={workUnitDeptTree} placeholder='请选择施工单位' />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label='施工单位附件上传' name='cbsWorkTrainList'>
              <Upload>
                <Button>上传文件</Button>
              </Upload>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label='项目预计开始时间'
              name='preStartTime'
              rules={[{ required: true, message: '请选择项目预计开始时间' }]}
            >
              <DatePicker className='w-full' allowClear placeholder='请选择项目预计开始时间' />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label='项目预计结束时间'
              name='preEndTime'
              rules={[{ required: true, message: '请选择项目预计结束时间' }]}
            >
              <DatePicker className='w-full' allowClear placeholder='请选择项目预计结束时间' />
            </Form.Item>
          </Col>
        </Row>
      ),
    },
    {
      key: 'workflow',
      label: '作业流程',
      children: <div>作业流程</div>,
    },
  ];

  useEffect(() => {
    const pageType = searchParams.get('pageType');
    setId(params.id || '');
    setPageType(pageType || '');
    document.title = pageTypeWithTitle[pageType as keyof typeof pageTypeWithTitle] || '';
    // 初始化 form 表单的值
    formRef.current?.setFieldsValue({ applyUnit: userInfo?.mainDeptId, applicant: userInfo?.sysUser.name });
  }, []);

  const onTankNameChange = (value: string, option?: TankListDto) => {
    const { medium, tankType, code, name } = option!;
    console.log(value, option);
    // tankId = value
    // tankName = `${code}${name}`
    formRef.current?.setFieldsValue({
      workName: `${dayjs().format('yyyy年MM月')}${code}${name}清罐作业`,
      tankMedium: medium,
      tankType,
    });
  };

  const onTankWorkTypeChange = (value: string, option?: any) => {};

  const onSubmit = async (isSubmit = false) => {
    if (isSubmit) {
      await formRef.current?.validateFields();
    }
    const formValues = formRef.current?.getFieldsValue(true);
    const payload = {
      ...formValues,
      preStartTime: dayjs(formValues.preStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
      preEndTime: dayjs(formValues.preEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
    };
    console.log('Success:', payload);
  };

  return (
    <div className='w-full h-full bg-[#f8f8f8] p-2'>
      <Card
        className='w-full h-full'
        styles={{ body: { width: '100%', height: '100%' } }}
        title={pageTypeWithTitle[pageType as keyof typeof pageTypeWithTitle] || ''}
        extra={
          <div className='w-full flex justify-between'>
            <Space>
              <Button onClick={() => navigate(-1)}>返回</Button>
              {pageType !== 'detail' && (
                <>
                  <Button type='primary' onClick={() => onSubmit()}>
                    保存预约
                  </Button>
                  <Button type='primary' onClick={() => onSubmit(true)}>
                    提交预约
                  </Button>
                </>
              )}
            </Space>
          </div>
        }
      >
        <Form ref={formRef} labelCol={{ flex: '140px' }} wrapperCol={{ flex: 1 }}>
          <Collapse ghost items={collapseProps} defaultActiveKey={['baseInfo', 'workflow']} />
        </Form>
      </Card>
    </div>
  );
}
