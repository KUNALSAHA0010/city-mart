
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { useState } from "react";

import AdminSidebar from "./AdminSidebar";
import "./AdminLayout.css";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  let user = {};

  try {
    user = JSON.parse(
      sessionStorage.getItem("citymart_user") || "{}"
    );
  } catch {
    user = {};
  }

  return (
    <div className="admin-layout">
      <div
        className={
          sidebarOpen
            ? "admin-sidebar-overlay show"
            : "admin-sidebar-overlay"
        }
        onClick={() => setSidebarOpen(false)}
      />

      <div
        className={
          sidebarOpen
            ? "admin-sidebar-wrapper open"
            : "admin-sidebar-wrapper"
        }
      >
        <AdminSidebar />
      </div>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={23} />
          </button>

          <div>
            <h3>Administration</h3>
            <p>Manage your City Mart platform</p>
          </div>

          <div className="admin-topbar-user">
            <div className="admin-avatar">
              {(user.name || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;
