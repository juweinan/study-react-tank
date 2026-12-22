import { useState, useEffect } from 'react';
import { useImmer } from 'use-immer';
import { Modal, Table, Input, Select, Button, Row, Col, Space } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { getDictListByType, getTrainConfigList } from '~/api';
import type { DictDto, TrainConfigInfoDto, TrainConfigListPayload } from '~/api/types';
import type { TableColumnsType, TableProps } from 'antd';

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
    dataIndex: 'sourceFileName.original',
    key: 'sourceFileName.original',
    align: 'center',
    minWidth: 200,
    render: (_: string, record: any) => record.sourceFileName.original,
  },
  {
    title: '事故简介',
    dataIndex: 'description',
    key: 'description',
    align: 'center',
    width: 200,
  },
];

export function TrainTableModal(props: { show: boolean }) {
  const [searchPayload, setSearchPayload] = useImmer<TrainConfigListPayload>({});
  const [workTypeOption, setWorkTypeOption] = useState<DictDto[]>([]);
  const [tableData, setTableData] = useState<TrainConfigInfoDto[]>([]);

  const onSearchFormItemChange = <K extends keyof TrainConfigListPayload>(
    value: TrainConfigListPayload[K],
    fieldName: K,
  ) => {
    setSearchPayload((draft) => {
      draft[fieldName] = value;
    });
  };

  const rowSelection: TableProps<TrainConfigInfoDto>['rowSelection'] = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: TrainConfigInfoDto[]) => {
      console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
    },
    getCheckboxProps: (record: TrainConfigInfoDto) => ({
      disabled: record.name === 'Disabled User', // Column configuration not to be checked
      name: record.name,
    }),
  };
  const getWorkTypeOption = async () => {
    const result = await getDictListByType('tank_ticket_type');
    setWorkTypeOption(result.data);
  };

  const getTableData = async () => {
    const result = await getTrainConfigList(searchPayload);
    setTableData(result.data);
  };

  useEffect(() => {
    getWorkTypeOption();
    getTableData();
  }, []);

  return (
    <Modal title='选择警示教育内容' open={props.show} width={1000}>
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
            <Button icon={<ReloadOutlined />}>重置</Button>
            <Button type='primary' icon={<SearchOutlined />}>
              查询
            </Button>
          </Space>
        </Col>
      </Row>

      <Table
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
