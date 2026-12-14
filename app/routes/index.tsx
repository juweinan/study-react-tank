import { redirect } from "react-router";

// 访问根路径时重定向到登录页
export function loader() {
  return redirect("/login");
}
