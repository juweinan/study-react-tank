import { describe, expect, it } from 'vitest';

import type { DictDto, TankWorkStepDto, TrainConfigInfoDto } from '@/api/types';
import { formatterWorkStepList, formatStepList } from '../model';

function createTrainConfig(id: string, ticketType: string | null, name = `培训-${id}`): TrainConfigInfoDto {
  return {
    id,
    name,
    trainType: 'ALARM_EDU',
    trainTypeName: '警示教育',
    ticketType,
    ticketTypeName: ticketType ? `类型-${ticketType}` : null,
    description: null,
    reason: null,
    sourceFile: 'file-1',
    fileType: 'MP4',
    createByName: null,
    updateByName: null,
    updateTime: '2026-01-01 00:00:00',
    convertFileId: null,
    convertStatus: null,
    convertStatusName: null,
    convertDuration: null,
    sourceFileName: {
      createTime: '',
      updateTime: '',
      delFlag: '0',
      createBy: null,
      updateBy: null,
      tenantId: '1',
      id: 'file-1',
      fileName: 'a.mp4',
      original: 'a.mp4',
      bucketName: 'public',
      type: 'mp4',
      fileSize: '100',
      version: '1',
      officeHistory: null,
      isShare: 'N',
      tag: null,
      isTemp: false,
      isPreSign: false,
      convertInfo: null,
      uuid: 'uuid-1',
    },
    trainConfigId: id,
  };
}

function createStep(overrides: Partial<TankWorkStepDto> = {}): TankWorkStepDto {
  return {
    id: 'step-1',
    tankFlowId: 'flow-1',
    stepName: '步骤1',
    phaseType: 'P1',
    phaseTypeName: '阶段1',
    trainConfig: [],
    trainConfigInfo: [],
    checklistId: null,
    checklistIdName: null,
    isAllowRemove: 'N',
    isAllowRemoveName: '否',
    sort: 1,
    createByName: null,
    updateByName: null,
    ...overrides,
  };
}

const phaseOptions: DictDto[] = [
  { label: '阶段1', value: 'P1' },
  { label: '阶段2', value: 'P2' },
];

describe('formatterWorkStepList', () => {
  it('转换步骤字段：id 置空、保留 stepId 与 checklistName', () => {
    const [item] = formatterWorkStepList([
      createStep({ id: 'step-9', checklistId: 'check-1', checklistIdName: '检查表A', stepName: '原始步骤' }),
    ]);

    expect(item.id).toBeUndefined();
    expect(item.stepId).toBe('step-9');
    expect(item.checklistId).toBe('check-1');
    expect(item.checklistName).toBe('检查表A');
    expect(item.stepName).toBe('原始步骤');
  });

  it('根据 trainConfigInfo 生成去重后的 ticketTypes 与 workTrainList', () => {
    const [item] = formatterWorkStepList([
      createStep({
        trainConfigInfo: [
          createTrainConfig('t-1', 'FCG'),
          createTrainConfig('t-2', 'FCG'),
          createTrainConfig('t-3', 'SW'),
        ],
      }),
    ]);

    expect(item.ticketTypes).toEqual(['FCG', 'SW']);
    expect(item.workTrainList).toHaveLength(3);
    expect(item.workTrainList?.[0]).toMatchObject({ trainConfigId: 't-1', id: undefined });
    expect(item.workTrainList?.[2]).toMatchObject({ trainConfigId: 't-3', id: undefined });
  });

  it('trainConfigInfo 为空时生成空的 ticketTypes 与 workTrainList', () => {
    const [item] = formatterWorkStepList([createStep()]);

    expect(item.ticketTypes).toEqual([]);
    expect(item.workTrainList).toEqual([]);
  });
});

describe('formatStepList', () => {
  it('空数组返回空数组', () => {
    expect(formatStepList([], phaseOptions)).toEqual([]);
  });

  it('按 sort 升序排序', () => {
    const result = formatStepList(
      [
        createStep({ id: 'a', stepName: '步骤A', sort: 3 }),
        createStep({ id: 'b', stepName: '步骤B', sort: 1 }),
        createStep({ id: 'c', stepName: '步骤C', sort: 2 }),
      ],
      phaseOptions,
    );

    expect(result.map((item) => item.stepName)).toEqual(['步骤B', '步骤C', '步骤A']);
  });

  it('sort 缺失或无法解析时排到最后，且保持原有顺序', () => {
    const result = formatStepList(
      [
        createStep({ id: 'a', stepName: '无 sort', sort: undefined }),
        createStep({ id: 'b', stepName: 'sort=2', sort: 2 }),
        createStep({ id: 'c', stepName: '无 sort2', sort: undefined }),
      ],
      phaseOptions,
    );

    expect(result.map((item) => item.stepName)).toEqual(['sort=2', '无 sort', '无 sort2']);
  });

  it('sort 相同时按 phaseType 在选项中的顺序排序，未命中的排在最后', () => {
    const result = formatStepList(
      [
        createStep({ id: 'a', phaseType: 'UNKNOWN', phaseTypeName: '未知', sort: 1 }),
        createStep({ id: 'b', phaseType: 'P2', phaseTypeName: '阶段2', sort: 1 }),
        createStep({ id: 'c', phaseType: 'P1', phaseTypeName: '阶段1', sort: 1 }),
      ],
      phaseOptions,
    );

    expect(result.map((item) => item.phaseType)).toEqual(['P1', 'P2', 'UNKNOWN']);
  });

  it('sort 与 phaseType 都相同时保持原始顺序', () => {
    const result = formatStepList(
      [
        createStep({ id: 'a', stepName: '第一条', sort: 1 }),
        createStep({ id: 'b', stepName: '第二条', sort: 1 }),
        createStep({ id: 'c', stepName: '第三条', sort: 1 }),
      ],
      phaseOptions,
    );

    expect(result.map((item) => item.stepName)).toEqual(['第一条', '第二条', '第三条']);
  });
});
