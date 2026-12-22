import { Space, Button, Input, Select } from 'antd';
import type { TableColumnsType } from 'antd';
import type { ChecklistDto, TankWorkStepGroupDto } from '@/api/types';

export interface TableColumnsActions {
  checkList: ChecklistDto[];
  onTableRowChange: (index: number, newValue: unknown) => void;
  onTrainModalShow: (value: unknown, record: TankWorkStepGroupDto, index: number) => void;
}

export function getTableColumns(actions: TableColumnsActions): TableColumnsType<TankWorkStepGroupDto> {
  return [
    {
      title: '序号',
      key: 'index',
      align: 'center',
      width: 70,
      render: (_: unknown, __: unknown, index: number) => index + 1,
    },
    {
      title: '阶段',
      dataIndex: 'phaseTypeName',
      key: 'phaseTypeName',
      align: 'center',
      minWidth: 200,
    },
    {
      title: '作业流程',
      dataIndex: 'stepName',
      key: 'stepName',
      align: 'center',
      minWidth: 200,
      // 手动新增的是输入框，否则就是文本
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        record.stepId ? (
          value
        ) : (
          <Input value={value} onChange={(newValue) => actions.onTableRowChange(index, newValue)} />
        ),
    },
    {
      title: '特殊作业类型',
      dataIndex: 'ticketTypesName',
      key: 'ticketTypesName',
      align: 'center',
      width: 200,
      // 点击输入框，显示弹窗选择内容
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        record.stepId ? value : <Input value={value} onClick={() => actions.onTrainModalShow(value, record, index)} />,
    },
    {
      title: '检查表名称',
      dataIndex: 'checklistIdName',
      key: 'checklistIdName',
      align: 'center',
      width: 200,
      // 手动新增的是输入框，否则就是文本框
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        record.stepId ? (
          value
        ) : (
          <Select
            value={record.checklistId}
            fieldNames={{ label: 'name', value: 'id' }}
            options={actions.checkList}
            onChange={(newValue) => actions.onTableRowChange(index, newValue)}
          />
        ),
    },
    {
      title: '警示教育',
      dataIndex: 'tankName',
      key: 'tankName',
      align: 'center',
      minWidth: 200,
    },
    {
      title: '承包商培训学习',
      dataIndex: 'tankName',
      key: 'tankName',
      align: 'center',
      width: 200,
      // 点击输入框，显示弹窗选择内容
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        record.stepId ? value : <Input value={value} onClick={() => actions.onTrainModalShow(value, record, index)} />,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      fixed: 'end',
      width: 120,
      render: (_: unknown, record: TankWorkStepGroupDto) => {
        return (
          <Space>
            <Button color='primary' variant='link'>
              新增
            </Button>
            {!record.stepId && (
              <Button color='primary' variant='link'>
                删除
              </Button>
            )}
          </Space>
        );
      },
    },
  ];
}
