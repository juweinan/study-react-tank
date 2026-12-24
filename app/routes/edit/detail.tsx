import { Descriptions } from 'antd';
import type { DescriptionsProps } from 'antd';
import type { TankWorkDto } from '@/api/types';

interface Props {
  extraFormData: Partial<TankWorkDto>;
}

export function TankDetail({ extraFormData }: Props) {
  const {
    applyUnit,
    applyUnitName,
    applicantName,
    tankName,
    workName,
    tankMedium,
    tankTypeName,
    tankWorkTypeName,
    workUnit,
    workUnitName,
    cbsWorkTrainList,
    preStartTime,
    preEndTime,
  } = extraFormData;

  const items: DescriptionsProps['items'] = [
    {
      key: 'applyUnit',
      label: '申请单位',
      children: applyUnitName || applyUnit || '-',
    },
    {
      key: 'applicantName',
      label: '申请人',
      children: applicantName || '-',
    },
    {
      key: 'tankName',
      label: '储罐名称',
      children: tankName || '-',
    },
    {
      key: 'workName',
      label: '项目名称',
      children: workName || '-',
    },
    {
      key: 'tankMedium',
      label: '介质',
      children: tankMedium || '-',
    },
    {
      key: 'tankTypeName',
      label: '储罐类型',
      children: tankTypeName || '-',
    },
    {
      key: 'tankWorkTypeName',
      label: '储罐作业方式',
      children: tankWorkTypeName || '-',
    },
    {
      key: 'workUnit',
      label: '施工单位',
      children: workUnitName?.length ? workUnitName.join('、') : workUnit?.length ? workUnit.join('、') : '-',
    },
    {
      key: 'cbsWorkTrainList',
      label: '施工单位附件上传',
      span: 2,
      children: cbsWorkTrainList?.length ? cbsWorkTrainList.map((item) => item.name).join('、') : '-',
    },
    {
      key: 'preStartTime',
      label: '项目预计开始时间',
      children: preStartTime || '-',
    },
    {
      key: 'preEndTime',
      label: '项目预计结束时间',
      children: preEndTime || '-',
    },
  ];

  return <Descriptions bordered column={2} items={items} />;
}
