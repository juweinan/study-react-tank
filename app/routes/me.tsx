import type { Route } from "./+types/me";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "我的" },
    { name: "description", content: "React Router 我的页面" },
  ];
}

export default function MePage() {
  return (
    <section className="page">
      <p className="page-eyebrow">个人模块</p>
      <h1>我的</h1>
      <p>这里可以展示用户资料、设置入口和其他个人相关内容。</p>
    </section>
  );
}
