import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Menu,
  X,
  LayoutDashboard,
  Store,
  Blocks,
  Package,
  Image,
  Settings,
  MapPin,
  Phone,
  Mail,
  Copy,
  Check,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  Clock,
  ExternalLink,
  Star,
  ArrowRight
} from "lucide-react";

import "./ShopDashboard.css";

const API_URL = "http://localhost:8080/api";

function ShopDashboard() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [store, setStore] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const token = sessionStorage.getItem("citymart_token");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          credentials: "include"
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load shop details.");
      }

      const storeData = await response.json();
      setStore(storeData);

      try {
        const modulesResponse = await fetch(
          `${API_URL}/shop-owner/stores/${storeId}/modules`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            credentials: "include"
          }
        );

        if (modulesResponse.ok) {
          const data = await modulesResponse.json();
          setModules(Array.isArray(data) ? data : []);
        } else {
          setModules([]);
        }
      } catch {
        setModules([]);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  const completedModules = modules.filter(
    (module) => module.status === "COMPLETED"
  ).length;

  const requiredModules = modules.filter(
    (module) => module.required
  );

  const completedRequiredModules = requiredModules.filter(
    (module) => module.status === "COMPLETED"
  ).length;

  const moduleProgress = requiredModules.length
    ? Math.round(
        (completedRequiredModules / requiredModules.length) * 100
      )
    : 0;

  const storePublicId =
    store?.storePublicId || store?.publicId || store?.id;

  const storeEmail =
    store?.email || store?.storeEmail || "";

  const storePhone =
    store?.phoneNumber || store?.phone || "";

  const fullAddress = [
    store?.address,
    store?.city,
    store?.state,
    store?.postalCode,
    store?.country
  ]
    .filter(Boolean)
    .join(", ");

  const mapUrl = fullAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        fullAddress
      )}`
    : "";

  const rating =
    store?.averageRating ?? store?.rating ?? null;

  const shopIsCompleted =
    store?.status === "COMPLETED";

  const copyStoreId = async () => {
    if (!storePublicId) return;

    try {
      await navigator.clipboard.writeText(
        String(storePublicId)
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setError("Unable to copy Store ID.");
    }
  };

  const navigateTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const menuItems = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      path: `/shop-owner/stores/${storeId}/dashboard`,
      active: true
    },
    {
      label: "Shop Details",
      icon: Store,
      path: `/shop-owner/manage-store/${storeId}`
    },
    {
      label: "Store Modules",
      icon: Blocks,
      path: `/shop-owner/stores/${storeId}/modules`
    }
  ];

  if (loading) {
    return (
      <div className="shop-dashboard-loading">
        <LoaderCircle
          className="shop-loading-icon"
          size={38}
        />
        <p>Loading your shop dashboard...</p>
      </div>
    );
  }

  if (error && !store) {
    return (
      <div className="shop-dashboard-error-page">
        <AlertCircle size={42} />

        <h2>Unable to load dashboard</h2>

        <p>{error}</p>

        <button onClick={fetchDashboardData}>
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  if (!store) return null;

  return (
    <div className="shop-dashboard-page">

      {/* HEADER */}
      <header className="shop-dashboard-header">
        <div className="shop-header-left">
          <button
            className="shop-menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={25} />
          </button>

          <div className="shop-brand">
            <div className="shop-brand-icon">
              C
            </div>

            <div className="shop-brand-name">
              <h2>
                <span>City</span>
                <strong>Mart</strong>
              </h2>

              <span className="shop-brand-subtitle">
                Shop Management
              </span>
            </div>
          </div>
        </div>

        <div className="shop-header-right">
          <button
            className="shop-owner-dashboard-button"
            onClick={() =>
              navigateTo("/shop-owner/dashboard")
            }
          >
            <LayoutDashboard size={17} />
            <span>Go to Owner Dashboard</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* NAVIGATION DRAWER */}
      {menuOpen && (
        <div
          className="shop-drawer-overlay"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="shop-floating-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shop-drawer-header">
              <div className="shop-drawer-brand">
                <div className="shop-brand-icon">
                  C
                </div>

                <div className="shop-drawer-brand-name">
                  <h3>
                    <span>City</span>
                    <strong>Mart</strong>
                  </h3>

                  <span>Shop Navigation</span>
                </div>
              </div>

              <button
                className="shop-drawer-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={22} />
              </button>
            </div>

            <div className="shop-drawer-store-info">
              <span>MANAGING SHOP</span>

              <h3>{store.storeName}</h3>

              <small>
                {storePublicId || "Store ID unavailable"}
              </small>
            </div>

            <nav className="shop-drawer-nav">
              <p className="shop-nav-heading">
                MAIN MENU
              </p>

              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    className={`shop-nav-item ${
                      item.active ? "active" : ""
                    }`}
                    onClick={() => navigateTo(item.path)}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <p className="shop-nav-heading shop-nav-heading-spaced">
                STORE MANAGEMENT
              </p>

              <div className="shop-nav-item shop-nav-disabled">
                <Package size={19} />
                <span>Products</span>
                <small>Coming soon</small>
              </div>

              <div className="shop-nav-item shop-nav-disabled">
                <Image size={19} />
                <span>Gallery</span>
                <small>Coming soon</small>
              </div>

              <div className="shop-nav-item shop-nav-disabled">
                <Settings size={19} />
                <span>Settings</span>
                <small>Coming soon</small>
              </div>
            </nav>

            <div className="shop-drawer-footer">
              <p>Every Store, One Platform.</p>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="shop-dashboard-content">

        {error && (
          <div className="shop-dashboard-inline-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {/* WELCOME */}
        <section className="shop-welcome-section">
          <div>
            <span className="shop-section-eyebrow">
              SHOP OWNER PANEL
            </span>

            <h1>Welcome to your shop dashboard!</h1>

            <p>
              Everything you need to manage your shop in one place.
            </p>
          </div>

          <button
            className="shop-refresh-button"
            onClick={fetchDashboardData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </section>

        {/* TOP: COVER + RATING */}
        <section className="shop-hero-grid">

          {/* SHOP COVER AND DETAILS */}
          <div className="shop-hero-left">
            <div className="shop-cover-wrapper">
              {store.coverImageUrl ? (
                <img
                  src={store.coverImageUrl}
                  alt="Shop cover"
                />
              ) : (
                <div className="shop-cover-placeholder">
                  <Store size={42} />
                  <span>Cover Picture</span>
                </div>
              )}
            </div>

            <div className="shop-hero-store-heading">
              <div className="shop-overview-logo">
                {store.logoUrl ? (
                  <img
                    src={store.logoUrl}
                    alt="Shop logo"
                  />
                ) : (
                  <span>C</span>
                )}
              </div>

              <div className="shop-hero-store-name">
                <h2>{store.storeName}</h2>

                <span className="shop-category-label">
                  {store.categoryName || "Store category"}
                </span>
              </div>
            </div>
          </div>

          {/* SHOP RATING */}
          <div className="shop-rating-panel">
            <h3 className="shop-rating-heading">
              Shop Rating
            </h3>

            <div className="shop-rating-number">
              <Star
                size={34}
                fill="#f59e0b"
                color="#f59e0b"
              />

              <strong>
                {rating !== null && rating !== undefined
                  ? Number(rating).toFixed(1)
                  : "—"}
              </strong>
            </div>

            <button
              className="shop-rating-owner-link"
              onClick={() =>
                navigateTo(
                  `/shop-owner/stores/${storeId}/reviews`
                )
              }
            >
              Go to Customer Reviews
              <ArrowRight size={17} />
            </button>
          </div>
        </section>

        {/* MIDDLE: STORE INFORMATION + SETUP TRACKER */}
        <section className="shop-middle-grid">

          {/* STORE INFORMATION */}
          <div className="shop-store-information">
            <div className="shop-panel-heading">
              <div>
                <span>STORE INFORMATION</span>
                <h2>All Details</h2>
                <p>
                  Your shop's contact and location information.
                </p>
              </div>

              <button
                className="shop-panel-edit-button"
                onClick={() =>
                  navigateTo(
                    `/shop-owner/manage-store/${storeId}`
                  )
                }
              >
                Edit Shop Details <ArrowRight size={15} />
              </button>
            </div>

            <div className="shop-store-info-grid">

              {/* STORE ID */}
              <div className="shop-info-box shop-info-id">
                <div className="shop-info-icon">
                  <Store size={19} />
                </div>

                <div className="shop-info-content">
                  <span>Store ID</span>
                  <strong>
                    {storePublicId || "Unavailable"}
                  </strong>
                </div>

                {storePublicId && (
                  <button
                    className="shop-info-copy-button"
                    onClick={copyStoreId}
                    title="Copy Store ID"
                  >
                    {copied ? (
                      <Check size={17} />
                    ) : (
                      <Copy size={17} />
                    )}
                  </button>
                )}
              </div>

              {/* PHONE */}
              <div className="shop-info-box">
                <div className="shop-info-icon">
                  <Phone size={19} />
                </div>

                <div className="shop-info-content">
                  <span>Contact Number</span>

                  {storePhone ? (
                    <a href={`tel:${storePhone}`}>
                      {storePhone}
                    </a>
                  ) : (
                    <strong>Not provided</strong>
                  )}
                </div>
              </div>

              {/* EMAIL */}
              <div className="shop-info-box">
                <div className="shop-info-icon">
                  <Mail size={19} />
                </div>

                <div className="shop-info-content">
                  <span>Shop Email</span>

                  {storeEmail ? (
                    <a href={`mailto:${storeEmail}`}>
                      {storeEmail}
                    </a>
                  ) : (
                    <strong>Not provided</strong>
                  )}
                </div>
              </div>

              {/* LOCATION */}
              <div className="shop-info-box shop-info-location">
                <div className="shop-info-icon">
                  <MapPin size={19} />
                </div>

                <div className="shop-info-content">
                  <span>Shop Location</span>

                  <strong>
                    {fullAddress || "Address not provided"}
                  </strong>

                  {mapUrl && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shop-info-map-link"
                    >
                      Open in Google Maps
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {copied && (
              <p className="shop-copy-success">
                <Check size={14} />
                Store ID copied successfully.
              </p>
            )}
          </div>

          {/* SETUP TRACKER */}
          <div className="shop-status-panel">
            <div className="shop-panel-heading">
              <div>
                <span>SETUP TRACKER</span>
                <h2>Shop Completion Status</h2>
                <p>
                  Monitor your shop setup and completion.
                </p>
              </div>
            </div>

            {/* BASIC STORE COMPLETION */}
            <div className="shop-status-item">
              <div className="shop-status-item-icon orange">
                <CheckCircle size={19} />
              </div>

              <div className="shop-status-item-content">
                <strong>Basic Store Completion</strong>

                <span>
                  {store.basicSetupCompleted
                    ? "Completed"
                    : "Pending"}
                </span>
              </div>

              {store.basicSetupCompleted ? (
                <CheckCircle
                  className="shop-status-check"
                  size={19}
                />
              ) : (
                <Clock
                  className="shop-status-pending"
                  size={19}
                />
              )}
            </div>

            {/* STORE MODULES */}
            <div className="shop-status-item">
              <div className="shop-status-item-icon purple">
                <Blocks size={19} />
              </div>

              <div className="shop-status-item-content">
                <strong>Store Modules</strong>

                <span>
                  {completedModules} of {modules.length} completed
                </span>
              </div>

              <ArrowRight
                size={17}
                className="shop-status-arrow"
              />
            </div>

            {/* SHOP COMPLETION STATUS */}
            <div className="shop-status-item">
              <div className="shop-status-item-icon green">
                <Store size={19} />
              </div>

              <div className="shop-status-item-content">
                <strong>Shop Completion Status</strong>

                <span>
                  {shopIsCompleted
                    ? "Completed"
                    : "In Progress"}
                </span>
              </div>

              {shopIsCompleted ? (
                <CheckCircle
                  className="shop-status-check"
                  size={19}
                />
              ) : (
                <Clock
                  className="shop-status-pending"
                  size={19}
                />
              )}
            </div>

            <button
              className="shop-manage-modules-button"
              onClick={() =>
                navigateTo(
                  `/shop-owner/stores/${storeId}/modules`
                )
              }
            >
              Manage Store Modules
              <ArrowRight size={17} />
            </button>
          </div>
        </section>

        {/* REQUIRED MODULE PROGRESS */}
        <section className="shop-module-progress-card">
          <div className="shop-section-heading">
            <div>
              <h2>Required Module Progress</h2>
              <p>
                Complete the required modules to prepare your shop.
              </p>
            </div>

            <button
              className="shop-view-modules-button"
              onClick={() =>
                navigateTo(
                  `/shop-owner/stores/${storeId}/modules`
                )
              }
            >
              Manage Modules
            </button>
          </div>

          <div className="shop-progress-info">
            <strong>
              {completedRequiredModules} of{" "}
              {requiredModules.length} required modules completed
            </strong>

            <span>{moduleProgress}%</span>
          </div>

          <div className="shop-progress-track">
            <div
              className="shop-progress-fill"
              style={{
                width: `${moduleProgress}%`
              }}
            />
          </div>

          {requiredModules.length === 0 && (
            <p className="shop-progress-note">
              No required modules are currently available for this shop.
            </p>
          )}
        </section>

        {/* QUICK ACTIONS */}
        <section className="shop-dashboard-section">
          <div className="shop-section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>
                Quick access to your important shop management tools.
              </p>
            </div>
          </div>

          <div className="shop-quick-actions-grid">

            {/* EDIT DETAILS */}
            <button
              className="shop-action-card"
              onClick={() =>
                navigateTo(
                  `/shop-owner/manage-store/${storeId}`
                )
              }
            >
              <div className="shop-action-icon">
                <Store size={24} />
              </div>

              <div>
                <h3>Edit Shop Details</h3>
                <p>
                  Update your shop information and images.
                </p>
              </div>

              <ArrowRight size={18} />
            </button>

            {/* MODULES */}
            <button
              className="shop-action-card"
              onClick={() =>
                navigateTo(
                  `/shop-owner/stores/${storeId}/modules`
                )
              }
            >
              <div className="shop-action-icon">
                <Blocks size={24} />
              </div>

              <div>
                <h3>Manage Store Modules</h3>
                <p>
                  Configure your category-specific modules.
                </p>
              </div>

              <ArrowRight size={18} />
            </button>

            {/* OWNER DASHBOARD */}
            <button
              className="shop-action-card"
              onClick={() =>
                navigateTo("/shop-owner/dashboard")
              }
            >
              <div className="shop-action-icon">
                <LayoutDashboard size={24} />
              </div>

              <div>
                <h3>Owner Dashboard</h3>
                <p>
                  Return to your main shop owner dashboard.
                </p>
              </div>

              <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="shop-dashboard-footer">
          <p>
            © {new Date().getFullYear()} City Mart.
            Every Store, One Platform.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default ShopDashboard;