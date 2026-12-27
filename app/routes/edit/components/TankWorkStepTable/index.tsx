import { useRef, useState } from 'react';
import { Row, Col, Table } from 'antd';
import { getTableColumns } from './table.columns';
import type { TrainModalPropDto, ChecklistDto, TrainConfigInfoDto } from '@/api/types';
import type { Updater } from 'use-immer';
import { TRAIN_TYPE_ENUM } from '~/api/enum';
import { TrainTableModal } from '../TrainTableModal';
import type { TankExtraFormData } from '../../model';

interface TableProps {
  isReadonly: boolean;
  checkList: ChecklistDto[];
  extraFormData: TankExtraFormData;
  setExtraFormData: Updater<TankExtraFormData>;
}
export function TankWorkStepTable(props: TableProps) {
  // 弹窗状态：null 表示关闭，对象承载本次弹窗需要的上下文
  const [modal, setModal] = useState<TrainModalPropDto | null>(null);
  // 手动新增行的自增 _id
  const nextRowId = useRef(1);

  // 作业流程表格列配置
  const tableColumns = getTableColumns({
    isReadonly: props.isReadonly,
    checkList: props.checkList,
    cbsWorkTrainList: props.extraFormData.cbsWorkTrainList ?? [],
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
        (trainType === TRAIN_TYPE_ENUM.ALARM_EDU
          ? workStepList?.[index]?.workTrainList?.map((item) => item.trainConfigId)
          : cbsWorkTrainList?.map((item) => item.trainConfigId)) ?? [];
      setModal({ rowIds, trainType, index });
    },
    onAddStep(index) {
      props.setExtraFormData((draft) => {
        const list = draft.workStepList;
        if (!list) return;
        const { phaseType, phaseTypeName } = list[index];
        list.splice(index + 1, 0, {
          _id: nextRowId.current++, // 添加 _id 主要用于批量删除时匹配到 index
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
    if (!modal) return;
    const { trainType, index } = modal;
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
    setModal(null);
  };

  return (
    <div>
      <Row gutter={7}>
        <Col span={24}>
          <Table
            rowKey={(record, index) => record.stepId ?? record._id ?? index ?? 0}
            bordered
            tableLayout='auto'
            scroll={{ x: 'max-content', y: '600px' }}
            pagination={false}
            dataSource={props.extraFormData.workStepList ?? []}
            columns={tableColumns}
          />
        </Col>
      </Row>

      <TrainTableModal
        show={modal !== null}
        extra={modal ?? {}}
        onModalCancel={() => setModal(null)}
        onModalOk={onModalOk}
      />
    </div>
  );
}
