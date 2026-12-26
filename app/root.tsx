import { useEffect } from 'react';
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

import type { Route } from './+types/root';
import '@/app.css';
import { ConfigProvider, App as AntdApp } from 'antd';
import { extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { ssrCache } from '@/antd-ssr';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import { setMessageApi } from '@/utils/message';

dayjs.locale('zh-cn');

export const links: Route.LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <StyleProvider cache={ssrCache}>
      <html lang='zh-CN'>
        <head>
          <meta charSet='utf-8' />
          <meta name='viewport' content='width=device-width, initial-scale=1' />
          <Meta />
          <Links />
          {import.meta.env.SSR && (
            <style
              data-antd-ssr
              dangerouslySetInnerHTML={{
                __html: extractStyle(ssrCache, { plain: true }),
              }}
            />
          )}
        </head>
        <body>
          <ConfigProvider locale={zhCN}>
            <AntdApp>
              <AntdMessageBridge />
              {children}
            </AntdApp>
          </ConfigProvider>
          <ScrollRestoration />
          <Scripts />
        </body>
      </html>
    </StyleProvider>
  );
}

export default function App() {
  return <Outlet />;
}

/** 将 AntdApp 上下文中的 message 实例注入到非 React 环境（如请求拦截器） */
function AntdMessageBridge() {
  const { message } = AntdApp.useApp();

  useEffect(() => {
    setMessageApi(message);
  }, [message]);

  return null;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = 'Oops!';
  let details = 'An unexpected error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? '404' : 'Error';
    details = error.status === 404 ? 'The requested page could not be found.' : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className='pt-16 p-4 container mx-auto'>
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className='w-full p-4 overflow-x-auto'>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
