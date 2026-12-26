import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter } from 'axios';
import type { MessageInstance } from 'antd/es/message/interface';

import request, { BusinessError } from '../request';
import { setMessageApi } from '../message';

function mockAdapter(data: unknown): AxiosAdapter {
  return async (config) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });
}

const messageError = vi.fn();
setMessageApi({ error: messageError } as unknown as MessageInstance);

describe('request 响应拦截器业务错误处理', () => {
  beforeEach(() => {
    messageError.mockClear();
  });

  it('code 为成功码时返回业务数据', async () => {
    request.defaults.adapter = mockAdapter({ code: 0, data: { id: '1' }, msg: '' });

    const result = await request.get('/test');

    expect(result).toEqual({ code: 0, data: { id: '1' }, msg: '' });
    expect(messageError).not.toHaveBeenCalled();
  });

  it('code 非成功码时提示错误并 reject BusinessError', async () => {
    request.defaults.adapter = mockAdapter({ code: 500, data: null, msg: '参数错误' });

    await expect(request.get('/test')).rejects.toMatchObject({ name: 'BusinessError', code: 500, message: '参数错误' });
    expect(messageError).toHaveBeenCalledWith('参数错误');
  });

  it('非统一包装响应直接返回原始数据', async () => {
    request.defaults.adapter = mockAdapter({ access_token: 'token' });

    const result = await request.get('/oauth');

    expect(result.data).toEqual({ access_token: 'token' });
    expect(messageError).not.toHaveBeenCalled();
  });

  it('业务错误可被识别为 BusinessError 实例', async () => {
    request.defaults.adapter = mockAdapter({ code: 1, data: null, msg: '' });

    await expect(request.get('/test')).rejects.toBeInstanceOf(BusinessError);
    expect(messageError).toHaveBeenCalledWith('请求失败');
  });
});
