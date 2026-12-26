import type { MessageInstance } from 'antd/es/message/interface';

/**
 * 全局 message 实例（由根组件通过 App.useApp() 注入）。
 * 请求层等非 React 环境需要提示时统一调用这里的封装，保证使用 antd App 上下文。
 */
let messageApi: MessageInstance | null = null;

export function setMessageApi(api: MessageInstance) {
  messageApi = api;
}

export function showErrorMessage(content: string) {
  messageApi?.error(content);
}
