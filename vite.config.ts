import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // 第三个参数传空字符串表示读取所有环境变量（不限于 VITE_ 前缀）
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [tailwindcss(), reactRouter()],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      proxy: {
        // 开发环境把 /api 开头的请求代理到后端，解决跨域问题
        "/api": {
          target: env.DEV_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
          // 如果后端接口本身不带 /api 前缀，打开下面这行
          // rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
