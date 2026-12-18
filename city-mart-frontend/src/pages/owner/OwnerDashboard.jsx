
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Store,
  ShoppingBag,
  Image,
  Plus,
  Building2,
  CheckCircle,
  MapPin,
  Pencil,
  ShieldCheck,
  Copy,
  Check,
  ArrowRight,
  LayoutDashboard,
  CalendarDays
} from "lucide-react";

import "./OwnerDashboard.css";

const API_URL = "http://localhost:8080/api";

function OwnerDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [stores, setStores] = useState([]);
  const [slots, setSlots] = useState([]);

  const [storesLoading, setStoresLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(true);

  const [storeError, setStoreError] = useState("");
  const [slotError, setSlotError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedStoreId, setCopiedStoreId] = useState("");

  // Fetch stores and slots from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = sessionStorage.getItem("citymart_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      };

      // Fetch owner's stores
      try {
        setStoresLoading(true);
        setStoreError("");

        const response = await fetch(
          `${API_URL}/shop-owner/stores/my`,
          {
            method: "GET",
            headers,
            credentials: "include"
          }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          const message = await response.text();
          throw new Error(message || "Unable to load your stores.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected store response from server.");
        }

        setStores(data);

      } catch (error) {
        console.error("Store loading error:", error);
        setStoreError(error.message || "Unable to load stores.");
      } finally {
        setStoresLoading(false);
      }

      // Fetch owner's slots
      try {
        setSlotsLoading(true);
        setSlotError("");

        const response = await fetch(
          `${API_URL}/shop-owner/slots/my`,
          {
            method: "GET",
            headers,
            credentials: "include"
          }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          const message = await response.text();
          throw new Error(message || "Unable to load your slots.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected slot response from server.");
        }

        setSlots(data);

      } catch (error) {
        console.error("Slot loading error:", error);
        setSlotError(error.message || "Unable to load slots.");
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate, location.key, refreshKey]);

  // Retry dashboard requests
  const handleRetry = () => {
    setRefreshKey(prev => prev + 1);
  };

  // Copy Store Public ID
  const handleCopyStoreId = async (publicId) => {
    if (!publicId) return;

    try {
      await navigator.clipboard.writeText(publicId);
      setCopiedStoreId(publicId);

      setTimeout(() => {
        setCopiedStoreId("");
      }, 2000);

    } catch (error) {
      console.error("Unable to copy Store Public ID:", error);
    }
  };

  // Store statistics
  const totalStores = stores.length;

  const completedStores = stores.filter(
    store => store.status === "COMPLETED"
  ).length;

  const pendingStores = stores.filter(
    store => store.status === "BUILDING"
  ).length;

  // Slot statistics
  const availableSlots = slots.filter(
    slot => slot.status === "AVAILABLE"
  ).length;

  const usedSlots = slots.filter(
    slot => slot.status === "USED"
  ).length;

  // Calculate basic store setup completion
  const getCompletion = (store) => {
    if (store.basicSetupCompleted === true) {
      return 100;
    }

    const requiredFields = [
      store.storeName,
      store.description,
      store.phoneNumber,
      store.address,
      store.city,
      store.state,
      store.postalCode,
      store.country,
      store.categoryId || store.category?.id,
      store.logoUrl,
      store.coverImageUrl
    ];

    const completedFields = requiredFields.filter(
      value =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    ).length;

    return Math.round(
      (completedFields / requiredFields.length) * 100
    );
  };

  // Check whether basic setup is complete
  const isBasicSetupComplete = (store) => {
    return (
      store.basicSetupCompleted === true ||
      store.status === "COMPLETED"
    );
  };

  // Open individual shop dashboard
  const handleOpenShopDashboard = (storeId) => {
    navigate(`/shop-owner/stores/${storeId}/dashboard`);
  };

  // Continue editing basic store setup
  const handleContinueSetup = (storeId) => {
    navigate(`/shop-owner/manage-store/${storeId}`);
  };

  return (
    <div className="owner-dashboard">

      {/* Dashboard Heading */}
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-label">SHOP OWNER PANEL</p>

          <h1>Welcome to Your Dashboard</h1>

          <p>
            Manage your stores and grow your business with City Mart.
          </p>
        </div>

        <Link to="/shop-owner/buy-slot" className="create-store-btn">
          <ShoppingBag size={19} />
          Buy Slot
        </Link>
      </div>

      {/* Dashboard Statistics */}
      <div className="dashboard-stats">

        <div className="stat-card">
          <div className="stat-icon store-icon">
            <Store size={23} />
          </div>

          <div>
            <p>Total Stores</p>
            <h2>
              {storesLoading ? "..." : storeError ? "—" : totalStores}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon slot-icon">
            <ShoppingBag size={23} />
          </div>

          <div>
            <p>Available Slots</p>
            <h2>
              {slotsLoading ? "..." : slotError ? "—" : availableSlots}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon pending-icon">
            <Building2 size={23} />
          </div>

          <div>
            <p>Stores Building</p>
            <h2>
              {storesLoading ? "..." : storeError ? "—" : pendingStores}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon approved-icon">
            <CheckCircle size={23} />
          </div>

          <div>
            <p>Completed Stores</p>
            <h2>
              {storesLoading ? "..." : storeError ? "—" : completedStores}
            </h2>
          </div>
        </div>

      </div>

      {/* Loading and Error Messages */}
      {storeError && (
        <p className="slot-error-message">
          Store Error: {storeError}{" "}
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </p>
      )}

      {slotError && (
        <p className="slot-error-message">
          Slot Error: {slotError}{" "}
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </p>
      )}

      {/* Main Dashboard Content */}
      <div className="dashboard-content">

        {/* My Stores */}
        <section className="my-stores-section">

          <div className="section-heading">
            <div>
              <h2>My Stores</h2>
              <p>
                Build, complete and manage your registered stores.
              </p>
            </div>
          </div>

          {storesLoading ? (

            <div className="empty-stores">
              <Store size={42} />
              <h3>Loading your stores...</h3>
              <p>Please wait while we retrieve your store information.</p>
            </div>

          ) : storeError ? (

            <div className="empty-stores">
              <Store size={42} />
              <h3>Unable to load stores</h3>
              <p>Please try again.</p>

              <button
                type="button"
                className="empty-create-btn"
                onClick={handleRetry}
              >
                Retry
              </button>
            </div>

          ) : stores.length === 0 ? (

            <div className="empty-stores">
              <Store size={42} />

              <h3>Your stores will appear here</h3>

              <p>
                You haven't registered any stores yet.
                Buy a slot and create your first store.
              </p>

              <Link
                to="/shop-owner/create-store"
                className="empty-create-btn"
              >
                <Plus size={18} />
                Create Your First Store
              </Link>
            </div>

          ) : (

            <div className="owner-stores-grid">

              {stores.map((store) => {
                const completion = getCompletion(store);
                const setupComplete = isBasicSetupComplete(store);

                return (
                  <div
                    className="owner-store-card"
                    key={store.id}
                  >

                    {/* Store Cover Image */}
                    <div className="owner-store-cover">
                      {store.coverImageUrl ? (
                        <img
                          src={store.coverImageUrl}
                          alt={`${store.storeName} cover`}
                        />
                      ) : (
                        <div className="owner-store-cover-placeholder">
                          <Image size={35} />
                          <span>Store Cover</span>
                        </div>
                      )}

                      {/* Store Logo */}
                      <div className="owner-store-logo">
                        {store.logoUrl ? (
                          <img
                            src={store.logoUrl}
                            alt={`${store.storeName} logo`}
                          />
                        ) : (
                          <Store size={30} />
                        )}
                      </div>
                    </div>

                    <div className="owner-store-card-content">

                      <span className="owner-store-category">
                        {store.categoryName ||
                          store.category?.name ||
                          "Uncategorized"}
                      </span>

                      <h3>{store.storeName}</h3>

                      {/* Store Public ID */}
                      <div className="owner-store-public-id">
                        <span>
                          Store ID:{" "}
                          <strong>
                            {store.storePublicId || "Not available"}
                          </strong>
                        </span>

                        {store.storePublicId && (
                          <button
                            type="button"
                            className="copy-store-id-btn"
                            onClick={() =>
                              handleCopyStoreId(store.storePublicId)
                            }
                            title="Copy Store Public ID"
                          >
                            {copiedStoreId === store.storePublicId ? (
                              <>
                                <Check size={15} />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy size={15} />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <p className="owner-store-location">
                        <MapPin size={15} />
                        {store.city}, {store.state}
                      </p>

                      <p className="owner-store-description">
                        {store.description}
                      </p>

                      {/* Show Progress Only Before Basic Setup Completion */}
                      {!setupComplete && (
                        <div className="owner-store-progress">

                          <div className="owner-store-progress-info">
                            <span>Basic Setup Completion</span>
                            <strong>{completion}%</strong>
                          </div>

                          <div className="owner-progress-track">
                            <div
                              className="owner-progress-fill"
                              style={{
                                width: `${completion}%`
                              }}
                            />
                          </div>

                        </div>
                      )}

                      {/* Store Creation Date */}
                      <div className="owner-store-card-footer">

                        <span className="owner-store-date-label">
                          <CalendarDays size={15} />
                          Shop Created At:
                        </span>

                        <span className="owner-store-date">
                          {store.createdAt
                            ? new Date(store.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric"
                                }
                              )
                            : "Not available"}
                        </span>

                      </div>

                      {/* Conditional Store Action */}
                      <div className="owner-store-actions">

                        {setupComplete ? (

                          <button
                            type="button"
                            className="owner-manage-store-btn"
                            onClick={() =>
                              handleOpenShopDashboard(store.id)
                            }
                          >
                            <LayoutDashboard size={17} />
                            Open Shop Dashboard
                            <ArrowRight size={16} />
                          </button>

                        ) : (

                          <button
                            type="button"
                            className="owner-manage-store-btn"
                            onClick={() =>
                              handleContinueSetup(store.id)
                            }
                          >
                            <Pencil size={16} />
                            Continue Setup
                          </button>

                        )}

                      </div>

                    </div>
                  </div>
                );
              })}

              {/* Add More Store Card */}
              <Link
                to="/shop-owner/create-store"
                className="add-more-store-card"
              >
                <div className="add-more-store-icon">
                  <Plus size={32} />
                </div>

                <h3>Add More Store</h3>

                <p>
                  Have another business? Create another store on City Mart.
                </p>

                <span className="add-more-store-text">
                  Add New Store <Plus size={16} />
                </span>
              </Link>

            </div>
          )}

        </section>

        {/* Dashboard Sidebar */}
        <aside className="dashboard-sidebar">

          <h2>Quick Actions</h2>

          <Link
            to="/shop-owner/verification"
            className="quick-action"
          >
            <ShieldCheck size={20} />
            <span>Verify Owner Profile</span>
          </Link>

          <Link
            to="/shop-owner/buy-slot"
            className="quick-action"
          >
            <ShoppingBag size={20} />
            <span>Buy Shop Slot</span>
          </Link>

          <Link
            to="/shop-owner/create-store"
            className="quick-action"
          >
            <Store size={20} />
            <span>Create Store</span>
          </Link>

          <Link
            to="/shop-owner/products"
            className="quick-action"
          >
            <ShoppingBag size={20} />
            <span>Manage Products</span>
          </Link>

          <Link
            to="/shop-owner/posters"
            className="quick-action"
          >
            <Image size={20} />
            <span>Manage Posters</span>
          </Link>

        </aside>

      </div>

    </div>
  );
}

export default OwnerDashboard;
