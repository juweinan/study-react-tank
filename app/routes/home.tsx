import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "首页" },
    { name: "description", content: "React Router 首页" },
  ];
}

export default function Home() {
  return (
    <section className="page">
      <p className="page-eyebrow">首页模块</p>
      <h1>欢迎来到首页</h1>
      <p>这里展示首页的主要内容，可以继续接入卡片、Banner 或数据请求。</p>
    </section>
  );
}
