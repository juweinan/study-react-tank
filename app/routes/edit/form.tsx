import { Row, Col, Form, Button, Input, Select, TreeSelect, Upload, DatePicker } from 'antd';
import type { DeptTreeDto, DictDto, TankListDto, TankWorkDto, TankWorkTypeDto } from '@/api/types';

interface Props {
  deptTree: DeptTreeDto[];
  tankNameList: TankListDto[];
  tankTypeList: DictDto[];
  tankWorkList: TankWorkTypeDto[];
  workUnitDeptTree: DeptTreeDto[];
  onTankNameChange: (option?: TankListDto | TankListDto[]) => void;
  onTankWorkTypeChange: (tankFlowId: string, option?: TankWorkTypeDto | TankWorkTypeDto[]) => void;
}

export function TankForm({ deptTree, tankNameList, tankTypeList, tankWorkList, workUnitDeptTree, ...actions }: Props) {
  return (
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
          name='applicantName'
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
            onChange={(_, option) => actions.onTankNameChange(option)}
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
        <Form.Item label='储罐作业方式' name='tankFlowId' rules={[{ required: true, message: '请选择储罐作业方式' }]}>
          <Select
            allowClear
            options={tankWorkList}
            placeholder='请选择储罐作业方式'
            onChange={(value, option) => actions.onTankWorkTypeChange(value, option)}
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label='施工单位' name='workUnit' rules={[{ required: true, message: '请选择施工单位' }]}>
          <TreeSelect allowClear multiple treeData={workUnitDeptTree} placeholder='请选择施工单位' />
        </Form.Item>
      </Col>
      {/* <Col span={24}>
        <Form.Item label='施工单位附件上传' name='cbsWorkTrainList'>
          <Upload>
            <Button>上传文件</Button>
          </Upload>
        </Form.Item>
      </Col> */}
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
  );
}
