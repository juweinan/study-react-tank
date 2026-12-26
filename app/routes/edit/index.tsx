import { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { Row, Col, Collapse, Form, Button, Space, Card, Table, App } from 'antd';
import type { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { useImmer } from 'use-immer';

import { useAuthStore } from '~/stores';
import { createTankProject, getFlowItemConfigList, getTankAgainDetail, getTankDetail, submitTankProject } from '~/api';
import type {
  TankListDto,
  TankWorkDto,
  TankWorkStepGroupDto,
  TankWorkTypeDto,
  TrainConfigInfoDto,
  TrainModalPropDto,
} from '@/api/types';
import { formatStepList, useLoadFormOption } from './hook';
import { getTableColumns } from './table.columns';
import { TrainTableModal } from './modal';
import { TRAIN_TYPE_ENUM } from '~/api/enum';
import { TankForm } from './form';
import { TankDetail } from './detail';

const pageTypeWithTitle = {
  create: '新增',
  detail: '详情',
  edit: '编辑',
  reapply: '重新申请',
};

/** 表单渲染的所有字段名 */
const FORM_FIELD_NAMES = [
  'applyUnit', // 申请单位
  'applicantName', // 申请人
  'tankId', // 储罐名称
  'workName', // 项目名称
  'tankMedium', // 介质
  'tankType', // 储罐类型
  'tankFlowId', // 储罐作业方式
  'workUnit', // 施工单位
  'cbsWorkTrainList', // 施工单位附件上传
  'preStartTime', // 项目预计开始时间
  'preEndTime', // 项目预计结束时间
] as const satisfies readonly (keyof TankWorkDto)[];

export function meta() {
  return [{ title: '储罐作业' }];
}

export default function EditPage() {
  const formRef = useRef<FormInstance>(null);

  const [loading, setLoading] = useState(false);
  const [pageType, setPageType] = useState('');
  const [trainModalShow, setTrainModalShow] = useState(false);
  const [trainModalExtra, setTrainModalExtra] = useState<TrainModalPropDto>({
    rowIds: [],
    trainType: undefined,
    index: -1,
  });
  const [extraFormData, setExtraFormData] = useImmer<Partial<TankWorkDto>>({});
  const { deptTree, tankNameList, tankTypeList, tankWorkList, tankPhaseTypeOptions, workUnitDeptTree, checkList } =
    useLoadFormOption();

  const { message } = App.useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { userInfo } = useAuthStore();

  // 作业流程表格列配置
  const tableColumns = getTableColumns({
    isReadonly: pageType === 'detail',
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
    onTrainModalShow(index, trainType) {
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
      children:
        pageType === 'detail' ? (
          <TankDetail extraFormData={extraFormData} />
        ) : (
          <TankForm
            deptTree={deptTree}
            tankNameList={tankNameList}
            tankTypeList={tankTypeList}
            tankWorkList={tankWorkList}
            workUnitDeptTree={workUnitDeptTree}
            onTankNameChange={(option) => onTankNameChange(option)}
            onTankWorkTypeChange={(...args) => onTankWorkTypeChange(...args)}
          />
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
                  rowKey={(record, index) => record.stepId ?? record._id ?? index ?? 0}
                  bordered
                  tableLayout='auto'
                  scroll={{ x: 'max-content', y: '600px' }}
                  pagination={false}
                  dataSource={extraFormData.workStepList ?? []}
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
    const id = searchParams.get('id') || undefined;
    const pageType = searchParams.get('pageType') || '';
    setPageType(pageType);
    document.title = pageTypeWithTitle[pageType as keyof typeof pageTypeWithTitle] || '';

    // 初始化 form 表单的值
    formRef.current?.setFieldsValue({
      applyUnit: userInfo?.mainDeptId,
      applicantName: userInfo?.sysUser?.name,
    });
    setExtraFormData((draft) => {
      draft.id = id;
      draft.applicant = userInfo?.sysUser?.userId;
    });
    getTankDetailData(id, pageType);
  }, []);

  const getTankDetailData = async (id?: string, pageType?: string) => {
    if (!id) return;
    let detailData: Partial<TankWorkDto> = {};
    if (pageType === 'reapply') {
      const result = await getTankAgainDetail(id);
      result.data.workStepList?.forEach((stepItem) => {
        stepItem.checklistId = undefined;
        stepItem.checklistName = undefined;
        stepItem.ticketTypes = [];
        stepItem.ticketTypesName = [];
        stepItem.workTrainList = [];
        // 因为再次预约时要清除部分字段，所以这些字段是可编辑的
        stepItem.isEditable = true;
      });
      result.data.cbsWorkTrainList = [];
      detailData = result.data;
    } else {
      const result = await getTankDetail(id);
      detailData = result.data;
    }
    setExtraFormData(detailData);
    const initFormData: Partial<Record<keyof TankWorkDto, unknown>> = {};
    FORM_FIELD_NAMES.forEach((field) => {
      initFormData[field] = detailData[field];
    });
    // DatePicker 的值必须是 dayjs 对象；空值传 undefined，避免 dayjs(undefined) 变成当前时间
    initFormData.preStartTime = detailData.preStartTime ? dayjs(detailData.preStartTime) : undefined;
    initFormData.preEndTime = detailData.preEndTime ? dayjs(detailData.preEndTime) : undefined;
    formRef.current?.setFieldsValue(initFormData);
  };

  /**
   * 储罐名称 Change
   * @param _
   * @param option
   */
  const onTankNameChange = (option?: TankListDto | TankListDto[]) => {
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
    const workStepList = formatStepList(result.data, tankPhaseTypeOptions);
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
    setTrainModalShow(false);
  };

  /**
   * 保存/提交
   * @param isSubmit
   */
  const onSubmit = async (isSubmit = false) => {
    try {
      await formRef.current?.validateFields();
      setLoading(true);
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
      message.success('操作成功');
      navigate(-1);
    } catch {
      // 表单校验错误由 Form 展示，请求错误已由请求层统一提示
    } finally {
      setLoading(false);
    }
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
                  <Button type='primary' loading={loading} onClick={() => onSubmit()}>
                    保存预约
                  </Button>
                  <Button type='primary' loading={loading} onClick={() => onSubmit(true)}>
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
        onModalCancel={() => setTrainModalShow(false)}
        onModalOk={onModalOk}
      />
    </div>
  );
}
