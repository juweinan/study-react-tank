import { describe, expect, it } from 'vitest';
import * as CryptoJS from 'crypto-js';

import { encryption } from '../encrypt';

const key = '1234567890abcdef';

describe('encryption', () => {
  it('Base64 模式只加密指定字段', () => {
    const result = encryption({
      data: { username: 'admin', password: '123456' },
      key,
      type: 'Base64',
      param: ['password'],
    });

    expect(result).toEqual({
      username: 'admin',
      password: btoa('123456'),
    });
  });

  it('AES 模式只加密指定字段，且可解密还原', () => {
    const result = encryption({
      data: { username: 'admin', password: '123456', grant_type: 'password' },
      key,
      param: ['password'],
    });

    expect(result.username).toBe('admin');
    expect(result.grant_type).toBe('password');
    expect(result.password).not.toBe('123456');

    const decrypted = CryptoJS.AES.decrypt(String(result.password), CryptoJS.enc.Latin1.parse(key), {
      iv: CryptoJS.enc.Latin1.parse(key),
      mode: CryptoJS.mode.CFB,
      padding: CryptoJS.pad.NoPadding,
    }).toString(CryptoJS.enc.Utf8);

    expect(decrypted).toBe('123456');
  });

  it('不修改传入的原始数据', () => {
    const data = { username: 'admin', password: '123456' };
    encryption({ data, key, param: ['password'] });

    expect(data.password).toBe('123456');
  });
});
