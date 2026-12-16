
import { useEffect, useState } from "react";
import {
  Store,
  ShieldCheck,
  Users,
  ShoppingBag
} from "lucide-react";

import "./AdminDashboard.css";

const API_URL = "http://localhost:8080/api";

function AdminDashboard() {
  const [stats, setStats] = useState({
    pendingVerifications: 0,
    totalStores: 0,
    totalShopOwners: 0,
    totalCustomers: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const token = sessionStorage.getItem("citymart_token");

      try {
        setLoading(true);
        setError("");

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const fetchOptions = {
          headers,
          credentials: "include"
        };

        const [
          verificationResponse,
          storeResponse,
          shopOwnerResponse,
          customerResponse
        ] = await Promise.all([
          fetch(
            `${API_URL}/admin/shop-owner-verifications/pending`,
            fetchOptions
          ),
          fetch(
            `${API_URL}/admin/stores`,
            fetchOptions
          ),
          fetch(
            `${API_URL}/admin/shop-owners`,
            fetchOptions
          ),
          fetch(
            `${API_URL}/admin/customers`,
            fetchOptions
          )
        ]);

        if (
          !verificationResponse.ok ||
          !storeResponse.ok ||
          !shopOwnerResponse.ok ||
          !customerResponse.ok
        ) {
          throw new Error(
            "Unable to load dashboard information. Please check the backend APIs."
          );
        }

        const [
          pendingOwners,
          stores,
          shopOwners,
          customers
        ] = await Promise.all([
          verificationResponse.json(),
          storeResponse.json(),
          shopOwnerResponse.json(),
          customerResponse.json()
        ]);

        setStats({
          pendingVerifications: Array.isArray(pendingOwners)
            ? pendingOwners.length
            : 0,

          totalStores: Array.isArray(stores)
            ? stores.length
            : 0,

          totalShopOwners: Array.isArray(shopOwners)
            ? shopOwners.length
            : 0,

          totalCustomers: Array.isArray(customers)
            ? customers.length
            : 0
        });

      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Pending Verifications",
      value: stats.pendingVerifications,
      icon: ShieldCheck,
      color: "orange"
    },
    {
      title: "Total Stores",
      value: stats.totalStores,
      icon: Store,
      color: "blue"
    },
    {
      title: "Total Shop Owners",
      value: stats.totalShopOwners,
      icon: ShoppingBag,
      color: "purple"
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "green"
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* PAGE HEADING */}
      <div className="admin-page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome to your City Mart administration dashboard.
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="admin-stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className="admin-stat-card"
              key={card.title}
            >
              <div className={`admin-stat-icon ${card.color}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{card.title}</p>

                <h2>
                  {loading ? "..." : card.value}
                </h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* WELCOME CARD */}
      <div className="admin-welcome-card">
        <h2>City Mart Administration</h2>

        <p>
          Manage shop owners, review verification applications,
          monitor stores, organize categories and manage customers
          from one place.
        </p>
      </div>

    </div>
  );
}

export default AdminDashboard;
