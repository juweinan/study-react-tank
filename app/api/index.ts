// 接口统一放在 app/api 下，按业务模块拆分文件，例如：

import request from '../utils/request';

export function getTenantList() {
  return request.get('/admin/tenant/list');
}

export {};
