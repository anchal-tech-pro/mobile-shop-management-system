
import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/", icon: "📊" },
  { name: "Mobiles", path: "/mobiles", icon: "📱" },
  { name: "Customers", path: "/customers", icon: "👥" },
  { name: "Suppliers", path: "/suppliers", icon: "🏢" },
  { name: "Purchases", path: "/purchases", icon: "📦" },
  { name: "Sales", path: "/sales", icon: "💰" },
  { name: "Billing", path: "/billing", icon: "🧾" },
  { name: "Employees", path: "/employees", icon: "👨‍💼" },
  { name: "Reports", path: "/reports", icon: "📈" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>MobileShop</h2>
        <p>Management System</p>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Mobile Shop Management</p>
        <small>Version 1.0.0</small>
      </div>
    </aside>
  );
}

export default Sidebar;
