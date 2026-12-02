import { createCache } from '@ant-design/cssinjs';

// 服务端渲染时用于收集 antd 组件样式的 cache 单例。
// 预渲染阶段 antd 组件会把样式注册进 cache，随后通过 extractStyle 提取并注入 <head>，
// 从而避免刷新时样式闪烁（FOUC）。
export const ssrCache = createCache();
