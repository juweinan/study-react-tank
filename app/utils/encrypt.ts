import * as CryptoJS from 'crypto-js';

export interface EncryptionParams {
  key: string;
  data: Record<string, unknown>;
  type?: string;
  param: string[];
}

export function encryption(params: EncryptionParams) {
  const { key, data, type, param } = params;
  const result = JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
  if (type === 'Base64') {
    param.forEach((ele) => {
      result[ele] = btoa(String(result[ele]));
    });
  } else {
    param.forEach((ele) => {
      const keyWordArray = CryptoJS.enc.Latin1.parse(key);
      const iv = keyWordArray;
      // 加密
      const encrypted = CryptoJS.AES.encrypt(String(result[ele]), keyWordArray, {
        iv: iv,
        mode: CryptoJS.mode.CFB,
        padding: CryptoJS.pad.NoPadding,
      });
      result[ele] = encrypted.toString();
    });
  }
  return result;
}
