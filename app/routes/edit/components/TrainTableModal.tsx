import { useState, useEffect, useRef } from 'react';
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
  const [searchPayload, setSearchPayload] = useState<TrainConfigListPayload>({});
  const [workTypeOption, setWorkTypeOption] = useState<DictDto[]>([]);
  const [tableData, setTableData] = useState<TrainConfigInfoDto[]>([]);
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);
  // 表格当前选中的行 key（对应 record.id）
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  // 已选行数据映射：跨搜索保留选中时，不在当前表格数据里的行也能取到完整数据
  const selectedRowMapRef = useRef(new Map<React.Key, TrainConfigInfoDto>());

  const onSearchFormItemChange = <K extends keyof TrainConfigListPayload>(
    value: TrainConfigListPayload[K],
    fieldName: K,
  ) => {
    setSearchPayload((prev) => ({ ...prev, [fieldName]: value }));
  };

  const rowSelection: TableProps<TrainConfigInfoDto>['rowSelection'] = {
    selectedRowKeys,
    preserveSelectedRowKeys: true,
    onChange: (keys, rows) => {
      const keySet = new Set(keys);
      // 被取消勾选的行（包括之前搜索条件选中的行）从映射中移除
      selectedRowMapRef.current.forEach((_, key) => {
        if (!keySet.has(key)) selectedRowMapRef.current.delete(key);
      });
      // 当前表格数据里被勾选的行更新到映射
      rows.forEach((row) => selectedRowMapRef.current.set(row.id, row));
      setSelectedRowKeys(keys);
    },
  };

  const onSearch = () => {
    void getTableData();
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
    const selectedRows = selectedRowKeys
      .map((key) => selectedRowMapRef.current.get(key))
      .filter((row): row is TrainConfigInfoDto => Boolean(row));
    if (selectedRows.length === 0) {
      message.warning('请至少选择一条');
      return;
    }
    props.onModalOk(selectedRows);
  };

  const getWorkTypeOption = async () => {
    try {
      const result = await getDictListByType('tank_ticket_type');
      setWorkTypeOption(result.data);
    } catch {
      // 请求错误已由请求层统一提示
    }
  };

  const getTableData = async (payload: TrainConfigListPayload = searchPayload) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const result = await getTrainConfigList({ ...payload, trainType: props.extra.trainType });
      if (requestId !== requestIdRef.current) return undefined;
      setTableData(result.data);
      return result.data;
    } catch {
      // 请求错误已由请求层统一提示
      return undefined;
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    getWorkTypeOption();
  }, []);

  /**
   * 初始化弹窗表格状态：按 trainType 拉取数据，并根据带入的 ids 选中匹配的行
   */
  useEffect(() => {
    if (!props.show) return;
    let canceled = false;

    const init = async () => {
      const ids = props.extra.rowIds ?? [];
      const data = await onResetSearch();
      if (canceled || !data) return;
      // 只选中当前表格数据中存在的行
      const matchedRows = data.filter((item) => ids.includes(item.id));
      selectedRowMapRef.current = new Map(matchedRows.map((item) => [item.id, item]));
      setSelectedRowKeys(matchedRows.map((item) => item.id));
    };

    init();
    return () => {
      canceled = true;
    };
  }, [props.show, props.extra.trainType, props.extra.rowIds]);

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
        loading={loading}
        dataSource={tableData}
        columns={tableColumns}
      />
    </Modal>
  );
}
