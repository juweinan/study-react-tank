/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** axios 请求基础路径，开发环境为 /api（由 vite proxy 转发） */
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
