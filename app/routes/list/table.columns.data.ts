import type { TableColumnGroupType } from 'antd';

export default [
  {
    title: '序号',
    key: 'index',
    align: 'center',
    width: 70,
    render: (_: unknown, __: unknown, index: number) => index + 1,
  },
  {
    title: '项目编号',
    dataIndex: 'workNo',
    key: 'workNo',
    align: 'center',
    width: 140,
  },
  {
    title: '项目名称',
    dataIndex: 'workName',
    key: 'workName',
    minWidth: 300,
  },
  {
    title: '申请单位',
    dataIndex: 'applyUnitName',
    key: 'applyUnitName',
    align: 'center',
    minWidth: 200,
  },
  {
    title: '项目状态',
    dataIndex: 'statusName',
    key: 'statusName',
    align: 'center',
    width: 140,

    //   { status: 'success', icon: <CheckCircleOutlined /> },
    // { status: 'processing', icon: <SyncOutlined spin /> },
    // { status: 'warning', icon: <ExclamationCircleOutlined /> },
    // { status: 'error',
  },
  {
    title: '储罐名称',
    dataIndex: 'tankName',
    key: 'tankName',
    align: 'center',
    minWidth: 200,
  },
  {
    title: '操作',
    dataIndex: 'address',
    key: 'address',
    align: 'center',
    width: 200,
  },
] as TableColumnGroupType[];
