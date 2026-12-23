import { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import {
  Row,
  Col,
  Collapse,
  Form,
  Button,
  Input,
  Select,
  Space,
  Card,
  TreeSelect,
  Upload,
  DatePicker,
  Table,
} from 'antd';
import type { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { useImmer } from 'use-immer';

import { useAuthStore } from '~/stores';
import { createTankProject, getFlowItemConfigList, submitTankProject } from '~/api';
import type {
  TankListDto,
  TankWorkDto,
  TankWorkStepGroupDto,
  TankWorkTypeDto,
  TrainConfigInfoDto,
  TrainModalPropDto,
} from '@/api/types';
import { useInitStepList, useLoadFormOption } from './hook';
import { getTableColumns } from './table.columns';
import { TrainTableModal } from './modal';
import { TRAIN_TYPE_ENUM } from '~/api/enum';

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

  const [pageType, setPageType] = useState('');
  const [trainModalShow, setTrainModalShow] = useState(false);
  const [trainModalExtra, setTrainModalExtra] = useState<TrainModalPropDto>({
    rowIds: [],
    trainType: undefined,
    index: -1,
  });
  const [extraFormData, setExtraFormData] = useImmer<Partial<TankWorkDto>>({});
  const { deptTree, tankNameList, tankTypeList, tankWorkList, workUnitDeptTree, checkList, tankPhaseTypeOptions } =
    useLoadFormOption();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { userInfo } = useAuthStore();

  // 作业流程表格列配置
  const tableColumns = getTableColumns({
    checkList,
    cbsWorkTrainList: extraFormData.cbsWorkTrainList!,
    workStepList: extraFormData.workStepList ?? [],
    onTableRowChange(index, dataList) {
      setExtraFormData((draft) => {
        const row = draft.workStepList?.[index];
        if (!row) return;
        dataList.forEach(({ field, value }) => {
          (row as Record<string, unknown>)[field] = value;
        });
      });
    },
    onTrainModalShow(_, index, trainType) {
      const { workStepList, cbsWorkTrainList } = extraFormData;
      const rowIds =
        trainType === TRAIN_TYPE_ENUM.ALARM_EDU
          ? (workStepList as TankWorkStepGroupDto[])[index]?.workTrainList?.map((item) => item.trainConfigId)
          : cbsWorkTrainList?.map((item) => item.trainConfigId);
      setTrainModalShow(true);
      setTrainModalExtra({ rowIds, trainType, index });
    },
    onAddStep(index) {
      setExtraFormData((draft) => {
        const list = draft.workStepList;
        if (!list) return;
        const { phaseType, phaseTypeName } = list[index];
        list.splice(index + 1, 0, {
          _id: Date.now(), // 添加 _id 主要用于批量删除时匹配到 index
          phaseType,
          phaseTypeName,
          ticketTypes: [],
          workTrainList: [],
        });
      });
    },
    onDeleteStep(index) {
      setExtraFormData((draft) => {
        draft.workStepList?.splice(index, 1);
      });
    },
  });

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
              name='tankFlowId'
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
      children: (
        <div>
          <Row gutter={7}>
            <Col span={24}>
              <Form.Item<TankWorkDto> label={null} name='workStepList'>
                <Table
                  bordered
                  tableLayout='auto'
                  scroll={{ x: 'max-content', y: '600px' }}
                  pagination={false}
                  dataSource={extraFormData.workStepList!}
                  columns={tableColumns}
                />
              </Form.Item>
            </Col>
          </Row>
        </div>
      ),
    },
  ];

  useEffect(() => {
    const id = searchParams.get('id');
    const pageType = searchParams.get('pageType');
    setPageType(pageType || '');
    document.title = pageTypeWithTitle[pageType as keyof typeof pageTypeWithTitle] || '';

    // 初始化 form 表单的值
    formRef.current?.setFieldsValue({
      applyUnit: userInfo?.mainDeptId,
      applicantName: userInfo?.sysUser?.name,
    });
    setExtraFormData((draft) => {
      draft.id = id || undefined;
      draft.applicant = userInfo?.sysUser?.userId;
    });
  }, []);

  /**
   * 储罐名称 Change
   * @param _
   * @param option
   */
  const onTankNameChange = (_: string, option?: TankListDto | TankListDto[]) => {
    const { medium, tankType, code, name, tankTypeName } = option as TankListDto;
    setExtraFormData((draft) => {
      draft.tankName = `${code}${name}`;
      draft.tankTypeName = tankTypeName;
    });
    formRef.current?.setFieldsValue({
      workName: `${dayjs().format('yyyy年MM月')}${code}${name}清罐作业`,
      tankMedium: medium,
      tankType,
    });
  };

  /**
   * 储罐作业方式 Change
   * @param tankFlowId
   * @param option
   */
  const onTankWorkTypeChange = async (tankFlowId: string, option?: TankWorkTypeDto | TankWorkTypeDto[]) => {
    const result = await getFlowItemConfigList({ tankFlowId });
    const workStepList = useInitStepList(result.data, tankPhaseTypeOptions);
    console.log('workStepList', workStepList);
    setExtraFormData((draft) => {
      draft.tankWorkType = (option as TankWorkTypeDto)?.tankWorkType;
      draft.workStepList = workStepList;
      draft.cbsWorkTrainList = [];
    });
  };

  /**
   * 作业流程选择弹窗
   * @param selectedRows
   */
  const onModalOk = (selectedRows: TrainConfigInfoDto[]) => {
    const { trainType, index } = trainModalExtra;
    // 与 formatterWorkStepList 中 workTrainList 的结构保持一致
    const workTrainList = selectedRows.map((item) => ({
      ...item,
      trainConfigId: item.id,
      id: undefined,
    }));
    setExtraFormData((draft) => {
      if (trainType === TRAIN_TYPE_ENUM.ALARM_EDU) {
        const row = index !== undefined && index >= 0 ? draft.workStepList?.[index] : undefined;
        if (!row) return;
        row.workTrainList = workTrainList;
        row.ticketTypes = [...new Set(selectedRows.map((item) => item.ticketType))];
      } else if (trainType === TRAIN_TYPE_ENUM.CBS_TRAIN) {
        draft.cbsWorkTrainList = workTrainList;
      }
    });
    onModalCancel();
  };

  const onModalCancel = () => {
    setTrainModalShow(false);
  };

  /**
   * 保存/提交
   * @param isSubmit
   */
  const onSubmit = async (isSubmit = false) => {
    await formRef.current?.validateFields();
    const formValues = formRef.current?.getFieldsValue(true);
    const payload = {
      ...extraFormData,
      ...formValues,
      workStepList: extraFormData.workStepList?.map((item, sort) => ({
        ...item,
        sort,
      })),
      preStartTime: dayjs(formValues.preStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
      preEndTime: dayjs(formValues.preEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
    };
    const requestApi = isSubmit ? submitTankProject : createTankProject;
    await requestApi(payload);
    navigate(-1);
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
      <TrainTableModal
        show={trainModalShow}
        extra={trainModalExtra}
        onModalCancel={onModalCancel}
        onModalOk={onModalOk}
      />
    </div>
  );
}
