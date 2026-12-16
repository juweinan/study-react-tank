import { redirect } from "react-router";

// 访问根路径时重定向到列表页
export function clientLoader() {
  return redirect("/list");
}
