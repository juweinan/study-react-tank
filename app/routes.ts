import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("list", "routes/list.tsx"),
    route("me", "routes/me.tsx"),
  ]),
] satisfies RouteConfig;
