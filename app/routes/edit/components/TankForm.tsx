import dayjs from 'dayjs';
import { Row, Col, Form, Input, Select, TreeSelect, DatePicker, type FormInstance } from 'antd';
import type { DeptTreeDto, DictDto, TankListDto, TankWorkDto, TankWorkTypeDto } from '@/api/types';
import type { Updater } from 'use-immer';
import { getFlowItemConfigList } from '~/api';
import { formatStepList } from '../model';
import { useRef } from 'react';

interface Props {
  formOptions: {
    deptTree: DeptTreeDto[];
    tankNameList: TankListDto[];
    tankTypeList: DictDto[];
    tankWorkList: TankWorkTypeDto[];
    tankPhaseTypeOptions: DictDto[];
    workUnitDeptTree: DeptTreeDto[];
  };
  formRef: React.RefObject<FormInstance<any> | null>;
  setExtraFormData: Updater<Partial<TankWorkDto>>;
}

export function TankForm({ formOptions, formRef, setExtraFormData }: Props) {
  /**
   * 储罐名称 Change
   * @param _
   * @param option
   */
  const onTankNameChange = (option?: TankListDto | TankListDto[]) => {
    if (Array.isArray(option)) return;
    if (!option) {
      // 清空储罐时，一并清空由储罐带出的关联字段
      setExtraFormData((draft) => {
        draft.tankName = undefined;
        draft.tankTypeName = undefined;
      });
      formRef.current?.setFieldsValue({
        workName: undefined,
        tankMedium: undefined,
        tankType: undefined,
      });
      return;
    }
    const { medium, tankType, code, name, tankTypeName } = option;
    setExtraFormData((draft) => {
      draft.tankName = `${code}${name}`;
      draft.tankTypeName = tankTypeName;
    });
    formRef.current?.setFieldsValue({
      workName: `${dayjs().format('YYYY年MM月')}${code}${name}清罐作业`,
      tankMedium: medium,
      tankType,
    });
  };

  /**
   * 储罐作业方式 Change
   * @param tankFlowId
   * @param option
   */
  const requestId = useRef(1);
  const onTankWorkTypeChange = async (tankFlowId?: string, option?: TankWorkTypeDto | TankWorkTypeDto[]) => {
    // 清空作业方式：不发请求，同时清掉依赖流程的数据，并让在途请求失效
    if (!tankFlowId) {
      requestId.current++;
      setExtraFormData((draft) => {
        draft.tankWorkType = undefined;
        draft.workStepList = [];
        draft.cbsWorkTrainList = [];
      });
      return;
    }
    const requestInnerId = ++requestId.current;
    try {
      const result = await getFlowItemConfigList({ tankFlowId });
      if (requestInnerId !== requestId.current) return;
      const workStepList = formatStepList(result.data, formOptions.tankPhaseTypeOptions);
      setExtraFormData((draft) => {
        draft.tankWorkType = (option as TankWorkTypeDto)?.tankWorkType;
        draft.workStepList = workStepList;
        draft.cbsWorkTrainList = [];
      });
    } catch {}
  };

  return (
    <Row gutter={7}>
      <Col span={12}>
        <Form.Item<TankWorkDto>
          label='申请单位'
          name='applyUnit'
          rules={[{ required: true, message: '请选择申请单位' }]}
        >
          <TreeSelect allowClear disabled treeData={formOptions.deptTree} placeholder='请选择申请单位' />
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
            options={formOptions.tankNameList}
            placeholder='请选择储罐名称'
            onChange={(_, option) => onTankNameChange(option)}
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
          <Select allowClear disabled options={formOptions.tankTypeList} placeholder='请选择储罐类型' />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label='储罐作业方式' name='tankFlowId' rules={[{ required: true, message: '请选择储罐作业方式' }]}>
          <Select
            allowClear
            options={formOptions.tankWorkList}
            placeholder='请选择储罐作业方式'
            onChange={(value, option) => onTankWorkTypeChange(value, option)}
          />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label='施工单位' name='workUnit' rules={[{ required: true, message: '请选择施工单位' }]}>
          <TreeSelect allowClear multiple treeData={formOptions.workUnitDeptTree} placeholder='请选择施工单位' />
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
  );
}
