import dayjs from 'dayjs';
import { useRef } from 'react';
import { Row, Col, Form, Input, Select, TreeSelect, DatePicker, type FormInstance } from 'antd';
import type { DeptTreeDto, TankListDto, TankWorkTypeDto } from '@/api/types';
import type { Updater } from 'use-immer';
import { getFlowItemConfigList } from '~/api';
import type { FormOptions } from '../hooks/loadOptionHook';
import { FORM_FIELD_NAMES, formatStepList } from '../model';
import type { TankExtraFormData, TankFormField, TankFormValues } from '../model';

interface Props {
  formOptions: FormOptions & { deptTree: DeptTreeDto[] };
  formRef: React.RefObject<FormInstance<TankFormValues> | null>;
  setExtraFormData: Updater<TankExtraFormData>;
}

interface FormFieldConfig {
  label: string;
  rules: { required: boolean; message: string }[];
  control: React.ReactNode;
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

  /**
   * 表单字段配置：key 必须与 FORM_FIELD_NAMES 完全一致（少写/多写会在编译期报错）
   */
  const formFields: Record<TankFormField, FormFieldConfig> = {
    applyUnit: {
      label: '申请单位',
      rules: [{ required: true, message: '请选择申请单位' }],
      control: <TreeSelect allowClear disabled treeData={formOptions.deptTree} placeholder='请选择申请单位' />,
    },
    applicantName: {
      label: '申请人',
      rules: [{ required: true, message: '请选择申请人' }],
      control: <Input allowClear disabled placeholder='请填写申请人' />,
    },
    tankId: {
      label: '储罐名称',
      rules: [{ required: true, message: '请选择储罐名称' }],
      control: (
        <Select
          allowClear
          options={formOptions.tankNameList}
          placeholder='请选择储罐名称'
          onChange={(_, option) => onTankNameChange(option as TankListDto | TankListDto[] | undefined)}
        />
      ),
    },
    workName: {
      label: '项目名称',
      rules: [{ required: true, message: '请输入项目名称' }],
      control: <Input allowClear placeholder='请输入项目名称' />,
    },
    tankMedium: {
      label: '介质',
      rules: [{ required: true, message: '请输入介质' }],
      control: <Input allowClear disabled placeholder='请输入介质' />,
    },
    tankType: {
      label: '储罐类型',
      rules: [{ required: true, message: '请选择储罐类型' }],
      control: <Select allowClear disabled options={formOptions.tankTypeList} placeholder='请选择储罐类型' />,
    },
    tankFlowId: {
      label: '储罐作业方式',
      rules: [{ required: true, message: '请选择储罐作业方式' }],
      control: (
        <Select
          allowClear
          options={formOptions.tankWorkList}
          placeholder='请选择储罐作业方式'
          onChange={(value, option) => onTankWorkTypeChange(value, option as TankWorkTypeDto | TankWorkTypeDto[] | undefined)}
        />
      ),
    },
    workUnit: {
      label: '施工单位',
      rules: [{ required: true, message: '请选择施工单位' }],
      control: (
        <TreeSelect allowClear multiple treeData={formOptions.workUnitDeptTree} placeholder='请选择施工单位' />
      ),
    },
    preStartTime: {
      label: '项目预计开始时间',
      rules: [{ required: true, message: '请选择项目预计开始时间' }],
      control: <DatePicker className='w-full' allowClear placeholder='请选择项目预计开始时间' />,
    },
    preEndTime: {
      label: '项目预计结束时间',
      rules: [{ required: true, message: '请选择项目预计结束时间' }],
      control: <DatePicker className='w-full' allowClear placeholder='请选择项目预计结束时间' />,
    },
  };

  return (
    <Row gutter={7}>
      {FORM_FIELD_NAMES.map((name) => {
        const { label, rules, control } = formFields[name];
        return (
          <Col span={12} key={name}>
            <Form.Item label={label} name={name} rules={rules}>
              {control}
            </Form.Item>
          </Col>
        );
      })}
    </Row>
  );
}
