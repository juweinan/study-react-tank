import { Space, Button, Input, Select } from 'antd';
import type { TableColumnsType } from 'antd';
import type { ChecklistDto, TankWorkStepGroupDto, WorkTrainFormItemDto } from '@/api/types';
import { TRAIN_TYPE_ENUM } from '~/api/enum';

export interface TableColumnsActions {
  isReadonly: boolean;
  checkList: ChecklistDto[];
  cbsWorkTrainList: WorkTrainFormItemDto[];
  /** 当前表格数据，用于计算合并单元格 */
  workStepList: TankWorkStepGroupDto[];
  onTableRowChange: <K extends keyof TankWorkStepGroupDto>(
    index: number,
    dataList: { field: K; value: TankWorkStepGroupDto[K] }[],
  ) => void;
  onTrainModalShow: (index: number, trainType: TRAIN_TYPE_ENUM) => void;
  onAddStep: (index: number) => void;
  onDeleteStep: (index: number) => void;
}

/**
 * 阶段列合并：连续相同 phaseType 的行合并为一个单元格
 */
function getPhaseCellSpan(workStepList: TankWorkStepGroupDto[], rowIndex: number) {
  const curRow = workStepList[rowIndex];
  if (!curRow) return { rowSpan: 1, colSpan: 1 };

  const prevRow = rowIndex > 0 ? workStepList[rowIndex - 1] : null;
  // 与上一行是同一阶段，该单元格已被合并隐藏
  if (prevRow && prevRow.phaseType === curRow.phaseType) {
    return { rowSpan: 0, colSpan: 0 };
  }

  // 向下查找相同 phaseType 的行数
  let rowSpan = 1;
  let nextRow = workStepList[rowIndex + rowSpan];
  while (nextRow && curRow.phaseType === nextRow.phaseType) {
    nextRow = workStepList[rowIndex + ++rowSpan];
  }
  return { rowSpan, colSpan: 1 };
}

/**
 * 承包商培训学习列合并：第一行合并所有行，其余行隐藏
 */
function getContractTrainCellSpan(workStepList: TankWorkStepGroupDto[], rowIndex: number) {
  if (rowIndex === 0) {
    return { rowSpan: workStepList.length, colSpan: 1 };
  }
  return { rowSpan: 0, colSpan: 0 };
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
      // 相同 phaseType 连续的单元格合并
      onCell: (_record, index) => getPhaseCellSpan(actions.workStepList, index ?? 0),
    },
    {
      title: '作业流程',
      dataIndex: 'stepName',
      key: 'stepName',
      align: 'center',
      minWidth: 200,
      // 手动新增的是输入框，否则就是文本
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        actions.isReadonly || record.stepId ? (
          value
        ) : (
          <Input
            value={value ?? ''}
            onChange={(e) => actions.onTableRowChange(index, [{ field: 'stepName', value: e.target.value }])}
          />
        ),
    },
    {
      title: '特殊作业类型',
      dataIndex: 'ticketTypesName',
      key: 'ticketTypesName',
      align: 'center',
      width: 200,
      render: (_: string, record: TankWorkStepGroupDto, index: number) => {
        const ticketTypeNameList = record.workTrainList
          ?.filter((item) => item.trainType === TRAIN_TYPE_ENUM.ALARM_EDU)
          ?.map((item) => item.ticketTypeName);

        const displayValue = [...new Set(ticketTypeNameList || [])]?.join('、');
        return actions.isReadonly ? (
          displayValue
        ) : (
          <Input
            value={displayValue}
            readOnly
            placeholder='请选择特殊作业类型'
            onClick={() => actions.onTrainModalShow(index, TRAIN_TYPE_ENUM.ALARM_EDU)}
          />
        );
      },
    },
    {
      title: '检查表名称',
      dataIndex: 'checklistName',
      key: 'checklistName',
      align: 'center',
      width: 200,
      // 手动新增的是输入框，否则就是文本框
      render: (value: string, record: TankWorkStepGroupDto, index: number) =>
        (actions.isReadonly || record.stepId) && !record.isEditable ? (
          value
        ) : (
          <Select
            value={value}
            fieldNames={{ label: 'name', value: 'id' }}
            options={actions.checkList}
            onChange={(newValue, option) =>
              actions.onTableRowChange(index, [
                { field: 'checklistId', value: newValue },
                { field: 'checklistName', value: (option as ChecklistDto)!.name },
              ])
            }
          />
        ),
    },
    {
      title: '警示教育',
      dataIndex: 'alarmEdu',
      key: 'alarmEdu',
      align: 'center',
      minWidth: 200,
      render: (_: string, record: TankWorkStepGroupDto) => {
        const ticketTypeNameList = record.workTrainList
          ?.filter((item) => item.trainType === TRAIN_TYPE_ENUM.ALARM_EDU)
          ?.map((item) => item.name);
        return ticketTypeNameList?.join('、');
      },
    },
    {
      title: '承包商培训学习',
      dataIndex: 'contractTrain',
      key: 'contractTrain',
      align: 'center',
      width: 200,
      onCell: (_record, index) => getContractTrainCellSpan(actions.workStepList, index ?? 0),
      render: (_: unknown, __: unknown, index: number) => {
        const displayValue = actions.cbsWorkTrainList?.map((item) => item.name)?.join('、');
        return actions.isReadonly ? (
          displayValue
        ) : (
          <Input
            value={displayValue}
            readOnly
            placeholder='请选择承包商培训学习'
            onClick={() => actions.onTrainModalShow(index, TRAIN_TYPE_ENUM.CBS_TRAIN)}
          />
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      fixed: 'end',
      hidden: actions.isReadonly,
      width: 120,
      render: (_: unknown, record: TankWorkStepGroupDto, index: number) => {
        return (
          <Space>
            <Button color='primary' variant='link' onClick={() => actions.onAddStep(index)}>
              新增
            </Button>
            {!record.stepId && (
              <Button color='primary' variant='link' onClick={() => actions.onDeleteStep(index)}>
                删除
              </Button>
            )}
          </Space>
        );
      },
    },
  ];
}
