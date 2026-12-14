
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  ShieldCheck,
  Tags,
  UserRound,
  LogOut,
  ShoppingBag
} from "lucide-react";

import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Shop Owners",
      path: "/admin/shop-owners",
      icon: Store
    },
    {
      name: "Owner Verification",
      path: "/admin/verifications",
      icon: ShieldCheck
    },
    {
      name: "Stores",
      path: "/admin/stores",
      icon: ShoppingBag
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: Tags
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: UserRound
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem("citymart_token");
    localStorage.removeItem("citymart_user");

    window.dispatchEvent(
      new Event("citymart-auth-changed")
    );

    navigate("/login");
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-brand-icon">C</div>
        <div>
          <h2>CityMart</h2>
          <span>ADMIN PANEL</span>
        </div>
      </div>

      <div className="admin-sidebar-section">
        <p className="admin-menu-heading">MAIN MENU</p>

        <nav className="admin-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="admin-sidebar-bottom">
        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
