import { NavLink, Outlet } from "react-router";

const menuItems = [
  { to: "/", label: "首页", end: true },
  { to: "/list", label: "储罐作业", end: false },
  { to: "/me", label: "我的", end: false },
] as const;

export default function AppLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <NavLink to="/" className="app-brand">
          学习 React
        </NavLink>

        <nav className="app-menu" aria-label="主导航">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? "app-menu-link active" : "app-menu-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
