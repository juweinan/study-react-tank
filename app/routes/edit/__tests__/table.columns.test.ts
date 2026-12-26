import { describe, expect, it, vi } from 'vitest';

import type { TankWorkStepGroupDto } from '@/api/types';
import { TRAIN_TYPE_ENUM } from '~/api/enum';
import { getTableColumns } from '../components/TankWorkStepTable/table.columns';
import type { TableColumnsActions } from '../components/TankWorkStepTable/table.columns';

type CellSpan = { rowSpan?: number; colSpan?: number };

function createRow(overrides: Partial<TankWorkStepGroupDto> = {}): TankWorkStepGroupDto {
  return {
    phaseType: 'P1',
    phaseTypeName: '阶段1',
    ticketTypes: [],
    workTrainList: [],
    ...overrides,
  };
}

function createActions(overrides: Partial<TableColumnsActions> = {}): TableColumnsActions {
  return {
    isReadonly: false,
    checkList: [],
    cbsWorkTrainList: [],
    workStepList: [],
    onTableRowChange: vi.fn(),
    onTrainModalShow: vi.fn(),
    onAddStep: vi.fn(),
    onDeleteStep: vi.fn(),
    ...overrides,
  };
}

function getOnCell(actions: TableColumnsActions, key: string) {
  const columns = getTableColumns(actions);
  const column = columns.find((item) => item.key === key) as
    | { onCell?: (record: TankWorkStepGroupDto, index?: number) => CellSpan }
    | undefined;
  return column?.onCell;
}

function getRender(actions: TableColumnsActions, key: string) {
  const columns = getTableColumns(actions);
  const column = columns.find((item) => item.key === key) as
    | { render?: (value: unknown, record: TankWorkStepGroupDto, index: number) => unknown }
    | undefined;
  return column?.render;
}

describe('阶段列合并 getPhaseCellSpan', () => {
  const list = [
    createRow({ phaseType: 'P1' }),
    createRow({ phaseType: 'P1' }),
    createRow({ phaseType: 'P2' }),
    createRow({ phaseType: 'P1' }),
  ];
  const onCell = getOnCell(createActions({ workStepList: list }), 'phaseTypeName');
  if (!onCell) throw new Error('phaseTypeName 列缺少 onCell');

  it('同阶段第一行向下合并', () => {
    expect(onCell(list[0], 0)).toEqual({ rowSpan: 2, colSpan: 1 });
  });

  it('同阶段后续行隐藏', () => {
    expect(onCell(list[1], 1)).toEqual({ rowSpan: 0, colSpan: 0 });
  });

  it('不连续的同阶段行分别合并', () => {
    expect(onCell(list[2], 2)).toEqual({ rowSpan: 1, colSpan: 1 });
    expect(onCell(list[3], 3)).toEqual({ rowSpan: 1, colSpan: 1 });
  });
});

describe('承包商培训学习列合并 getContractTrainCellSpan', () => {
  const list = [createRow(), createRow(), createRow()];
  const onCell = getOnCell(createActions({ workStepList: list }), 'contractTrain');
  if (!onCell) throw new Error('contractTrain 列缺少 onCell');

  it('第一行合并所有行', () => {
    expect(onCell(list[0], 0)).toEqual({ rowSpan: 3, colSpan: 1 });
  });

  it('其余行隐藏', () => {
    expect(onCell(list[1], 1)).toEqual({ rowSpan: 0, colSpan: 0 });
    expect(onCell(list[2], 2)).toEqual({ rowSpan: 0, colSpan: 0 });
  });
});

describe('列渲染逻辑', () => {
  it('只读模式下操作列隐藏', () => {
    const columns = getTableColumns(createActions({ isReadonly: true }));
    const actionColumn = columns.find((item) => item.key === 'action') as { hidden?: boolean } | undefined;
    expect(actionColumn?.hidden).toBe(true);
  });

  it('详情只读时作业流程直接展示文本，编辑时渲染输入框', () => {
    const readonlyRender = getRender(createActions({ isReadonly: true }), 'stepName');
    const editRender = getRender(createActions(), 'stepName');
    if (!readonlyRender || !editRender) throw new Error('stepName 列缺少 render');

    const record = createRow({ stepName: '旧步骤' });
    expect(readonlyRender('旧步骤', record, 0)).toBe('旧步骤');
    expect(typeof editRender('旧步骤', record, 0)).toBe('object');
  });

  it('特殊作业类型按警示教育培训去重拼接名称', () => {
    const render = getRender(createActions({ isReadonly: true }), 'ticketTypesName');
    if (!render) throw new Error('ticketTypesName 列缺少 render');

    const record = createRow({
      workTrainList: [
        { trainType: TRAIN_TYPE_ENUM.ALARM_EDU, ticketTypeName: '动火作业' },
        { trainType: TRAIN_TYPE_ENUM.ALARM_EDU, ticketTypeName: '动火作业' },
        { trainType: TRAIN_TYPE_ENUM.ALARM_EDU, ticketTypeName: '受限空间' },
        { trainType: TRAIN_TYPE_ENUM.CBS_TRAIN, ticketTypeName: '承包商培训' },
      ] as unknown as TankWorkStepGroupDto['workTrainList'],
    });

    expect(render(undefined, record, 0)).toBe('动火作业、受限空间');
  });
});
