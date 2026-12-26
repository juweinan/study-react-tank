import { useState, useEffect } from 'react';
import { useImmer } from 'use-immer';
import { App, Modal, Table, Input, Select, Button, Row, Col, Space } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { getDictListByType, getTrainConfigList } from '~/api';
import type { DictDto, TrainConfigInfoDto, TrainConfigListPayload, TrainModalPropDto } from '~/api/types';
import type { TableColumnsType, TableProps } from 'antd';
import { TRAIN_TYPE_ENUM } from '~/api/enum';

interface Props {
  show: boolean;
  extra: TrainModalPropDto;
  onModalOk: (selectedRows: TrainConfigInfoDto[]) => void;
  onModalCancel: () => void;
}

const tableColumns: TableColumnsType<TrainConfigInfoDto> = [
  {
    title: '序号',
    key: 'index',
    align: 'center',
    width: 65,
    render: (_: unknown, __: unknown, index: number) => index + 1,
  },
  {
    title: '事故名称',
    dataIndex: 'name',
    key: 'name',
    align: 'center',
    minWidth: 200,
  },
  {
    title: '作业类型',
    dataIndex: 'ticketTypeName',
    key: 'ticketTypeName',
    align: 'center',
    width: 100,
  },
  {
    title: '事故文件',
    dataIndex: 'sourceFileName',
    key: 'sourceFileName',
    align: 'center',
    minWidth: 200,
    render: (_: string, record: TrainConfigInfoDto) => record?.sourceFileName?.original,
  },
  {
    title: '事故简介',
    dataIndex: 'description',
    key: 'description',
    align: 'center',
    width: 200,
  },
];

export function TrainTableModal(props: Props) {
  const { message } = App.useApp();
  const [searchPayload, setSearchPayload] = useImmer<TrainConfigListPayload>({});
  const [workTypeOption, setWorkTypeOption] = useState<DictDto[]>([]);
  const [tableData, setTableData] = useState<TrainConfigInfoDto[]>([]);
  // 表格当前选中的行 key（对应 record.id）
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  // 表格当前选中的行数据
  const [selectedRows, setSelectedRows] = useState<TrainConfigInfoDto[]>([]);

  const onSearchFormItemChange = <K extends keyof TrainConfigListPayload>(
    value: TrainConfigListPayload[K],
    fieldName: K,
  ) => {
    setSearchPayload((draft) => {
      draft[fieldName] = value;
    });
  };

  const rowSelection: TableProps<TrainConfigInfoDto>['rowSelection'] = {
    selectedRowKeys,
    onChange: (selectedRowKeys: React.Key[], selectedRows: TrainConfigInfoDto[]) => {
      setSelectedRowKeys(selectedRowKeys);
      setSelectedRows(selectedRows);
    },
  };

  const onSearch = () => {
    getTableData();
  };

  const onResetSearch = async () => {
    const resetPayload = {
      ticketType: undefined,
      keyword: '',
    };
    setSearchPayload(resetPayload);
    return getTableData(resetPayload);
  };

  const onModalOk = () => {
    if (selectedRows.length === 0) {
      message.warning('请至少选择一条');
      return;
    }
    props.onModalOk(selectedRows);
  };

  const getWorkTypeOption = async () => {
    const result = await getDictListByType('tank_ticket_type');
    setWorkTypeOption(result.data);
  };

  const getTableData = async (payload: TrainConfigListPayload = searchPayload) => {
    const result = await getTrainConfigList({ ...payload, trainType: props.extra.trainType });
    setTableData(result.data);
    return result.data;
  };

  /**
   * 初始化弹窗表格状态：按 trainType 拉取数据，并根据带入的 ids 选中匹配的行
   */
  const initTableState = async () => {
    const ids = props.extra.rowIds ?? [];
    const data = await onResetSearch();
    // 只选中当前表格数据中存在的行
    const matchedRows = data.filter((item) => ids.includes(item.id));
    setSelectedRowKeys(matchedRows.map((item) => item.id));
    setSelectedRows(matchedRows);
  };

  useEffect(() => {
    getWorkTypeOption();
  }, []);

  useEffect(() => {
    if (props.show) {
      initTableState();
    }
  }, [props.show]);

  return (
    <Modal
      title={`选择${props.extra.trainType === TRAIN_TYPE_ENUM.ALARM_EDU ? '警示教育' : '承包商培训学习'}内容`}
      open={props.show}
      width={1000}
      onOk={onModalOk}
      onCancel={props.onModalCancel}
    >
      <Row gutter={7}>
        <Col span={6}>
          <Select
            className='w-full'
            value={searchPayload.ticketType}
            allowClear
            options={workTypeOption}
            placeholder='请选择作业类型'
            onChange={(value) => onSearchFormItemChange(value, 'ticketType')}
          />
        </Col>
        <Col span={6}>
          <Input
            value={searchPayload.keyword}
            allowClear
            placeholder='请输入事故名称'
            onChange={(e) => onSearchFormItemChange(e.target.value, 'keyword')}
          />
        </Col>
        <Col span={6}>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={onResetSearch}>
              重置
            </Button>
            <Button type='primary' icon={<SearchOutlined />} onClick={onSearch}>
              查询
            </Button>
          </Space>
        </Col>
      </Row>

      <Table
        rowKey='id'
        rowSelection={{ type: 'checkbox', ...rowSelection }}
        className='mt-6'
        bordered
        tableLayout='auto'
        scroll={{ x: 'max-content', y: '55vh' }}
        pagination={false}
        dataSource={tableData}
        columns={tableColumns}
      />
    </Modal>
  );
}
