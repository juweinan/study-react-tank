import { Space, Tag, Button } from 'antd';
import type { TableColumnsType } from 'antd';
import type { TankWorkDto } from '@/api/types';
import { TankStatusEnum } from '~/types/enum';

export interface TableColumnsActions {
  onDetail: (record: TankWorkDto) => void;
  onEdit: (record: TankWorkDto) => void;
  onReapply: (record: TankWorkDto) => void;
}

export function getTableColumns(actions: TableColumnsActions): TableColumnsType<TankWorkDto> {
  return [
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
      render: (value: string, record: TankWorkDto) => {
        let status = 'processing';
        switch (record.status) {
          case TankStatusEnum.APPROVE:
            status = 'warning';
            break;
          case TankStatusEnum.PASS:
            status = 'success';
            break;
          case TankStatusEnum.REFUSE:
            status = 'error';
            break;
          case TankStatusEnum.CANCEL:
          case TankStatusEnum.UN_SUBMIT:
            status = 'processing';
            break;
        }

        return (
          <Tag color={status} variant='solid'>
            {value}
          </Tag>
        );
      },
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
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      fixed: 'end',
      width: 140,
      render: (_: unknown, record: TankWorkDto) => {
        const { APPROVE, PASS, REFUSE, CANCEL, UN_SUBMIT } = TankStatusEnum;
        const status = record.status as unknown as TankStatusEnum;
        return (
          <Space>
            <Button color='primary' variant='link' onClick={() => actions.onDetail(record)}>
              详情
            </Button>
            {[UN_SUBMIT].includes(status) && (
              <Button color='primary' variant='link' onClick={() => actions.onEdit(record)}>
                编辑
              </Button>
            )}
            {[PASS, REFUSE, CANCEL].includes(status) && (
              <Button color='primary' variant='link' onClick={() => actions.onReapply(record)}>
                再次申请
              </Button>
            )}
          </Space>
        );
      },
    },
  ];
}
