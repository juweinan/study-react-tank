import { Row, Col, Form, Table } from 'antd';
import { getTableColumns } from './table.columns';
import type {
  TankWorkDto,
  TankWorkStepGroupDto,
  TrainModalPropDto,
  ChecklistDto,
  TrainConfigInfoDto,
} from '@/api/types';
import type { Updater } from 'use-immer';
import { TRAIN_TYPE_ENUM } from '~/api/enum';
import { TrainTableModal } from '../TrainTableModal';
import { useState } from 'react';

interface TableProps {
  isReadonly: boolean;
  checkList: ChecklistDto[];
  extraFormData: Partial<TankWorkDto>;
  setExtraFormData: Updater<Partial<TankWorkDto>>;
}
export function TankWorkStepTable(props: TableProps) {
  const [trainModalShow, setTrainModalShow] = useState(false);
  const [trainModalExtra, setTrainModalExtra] = useState<TrainModalPropDto>({
    rowIds: [],
    trainType: undefined,
    index: -1,
  });

  // 作业流程表格列配置
  const tableColumns = getTableColumns({
    isReadonly: props.isReadonly,
    checkList: props.checkList,
    cbsWorkTrainList: props.extraFormData.cbsWorkTrainList!,
    workStepList: props.extraFormData.workStepList ?? [],
    onTableRowChange(index, dataList) {
      props.setExtraFormData((draft) => {
        const row = draft.workStepList?.[index];
        if (!row) return;
        dataList.forEach(({ field, value }) => {
          (row as Record<string, unknown>)[field] = value;
        });
      });
    },
    onTrainModalShow(index, trainType) {
      const { workStepList, cbsWorkTrainList } = props.extraFormData;
      const rowIds =
        trainType === TRAIN_TYPE_ENUM.ALARM_EDU
          ? (workStepList as TankWorkStepGroupDto[])[index]?.workTrainList?.map((item) => item.trainConfigId)
          : cbsWorkTrainList?.map((item) => item.trainConfigId);
      setTrainModalShow(true);
      setTrainModalExtra({ rowIds, trainType, index });
    },
    onAddStep(index) {
      props.setExtraFormData((draft) => {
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
      props.setExtraFormData((draft) => {
        draft.workStepList?.splice(index, 1);
      });
    },
  });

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
    props.setExtraFormData((draft) => {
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

  return (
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
              dataSource={props.extraFormData.workStepList ?? []}
              columns={tableColumns}
            />
          </Form.Item>
        </Col>
      </Row>

      <TrainTableModal
        show={trainModalShow}
        extra={trainModalExtra}
        onModalCancel={() => setTrainModalShow(false)}
        onModalOk={onModalOk}
      />
    </div>
  );
}
