
import { useEffect, useMemo, useState } from "react";

import {
  Store,
  Search,
  MapPin,
  Phone,
  Eye,
  RefreshCw,
  X,
  Building2,
  CalendarDays,
  Tag,
  User,
  AlertCircle,
  Copy,
  Check,
  Mail
} from "lucide-react";

import "./AdminStores.css";

const API_URL = "http://localhost:8080/api";

function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedStore, setSelectedStore] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [copiedId, setCopiedId] = useState("");

  // AUTHENTICATION
  const getToken = () =>
    sessionStorage.getItem("citymart_token");

  const getAuthHeaders = () => {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    return {
      Authorization: `Bearer ${token}`
    };
  };

  // FETCH ALL STORES
  const fetchStores = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/stores`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "You are not authorized to view stores."
            : "Unable to load stores."
        );
      }

      const data = await response.json();
      setStores(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // COPY PUBLIC ID
  const handleCopyId = async (publicId) => {
    if (!publicId) return;

    try {
      await navigator.clipboard.writeText(publicId);

      setCopiedId(publicId);

      setTimeout(() => {
        setCopiedId((current) =>
          current === publicId ? "" : current
        );
      }, 2000);

    } catch (err) {
      console.error("Unable to copy Public ID:", err);
    }
  };

  // SEARCH AND FILTER
  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        store.storeName?.toLowerCase().includes(searchText) ||
        store.storePublicId?.toLowerCase().includes(searchText) ||
        store.ownerPublicId?.toLowerCase().includes(searchText) ||
        store.ownerName?.toLowerCase().includes(searchText) ||
        store.ownerEmail?.toLowerCase().includes(searchText) ||
        store.categoryName?.toLowerCase().includes(searchText) ||
        store.city?.toLowerCase().includes(searchText) ||
        store.state?.toLowerCase().includes(searchText) ||
        store.phoneNumber?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || store.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [stores, search, statusFilter]);

  const buildingCount = stores.filter(
    (store) => store.status === "BUILDING"
  ).length;

  const completedCount = stores.filter(
    (store) => store.status === "COMPLETED"
  ).length;

  // OPEN STORE DETAILS
  const openStoreDetails = async (storeId) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedStore(null);

      const response = await fetch(
        `${API_URL}/admin/stores/${storeId}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load store details.");
      }

      const data = await response.json();
      setSelectedStore(data);

    } catch (err) {
      setDetailsError(err.message || "Something went wrong.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedStore(null);
    setDetailsError("");
    setDetailsLoading(false);
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getLocation = (store) => {
    return [
      store.city,
      store.state,
      store.country
    ].filter(Boolean).join(", ") || "Location not provided";
  };

  const getStatusClass = (status) => {
    return status === "COMPLETED" ? "completed" : "building";
  };

  // REUSABLE PUBLIC ID DISPLAY
  const PublicIdDisplay = ({ label, value }) => (
    <div className="admin-store-public-id">
      <div>
        <span>{label}</span>
        <strong>{value || "Not available"}</strong>
      </div>

      {value && (
        <button
          type="button"
          onClick={() => handleCopyId(value)}
          title={`Copy ${label}`}
        >
          {copiedId === value ? (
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
  );

  return (
    <div className="admin-stores-page">

      {/* PAGE HEADER */}
      <div className="admin-stores-header">
        <div>
          <h1>Store Management</h1>
          <p>View and manage information about registered stores.</p>
        </div>

        <button
          className="stores-refresh-btn"
          onClick={fetchStores}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="stores-stats-grid">

        <div className="stores-stat-card">
          <div className="stores-stat-icon total">
            <Store size={22} />
          </div>
          <div>
            <span>Total Stores</span>
            <h2>{stores.length}</h2>
          </div>
        </div>

        <div className="stores-stat-card">
          <div className="stores-stat-icon building">
            <Building2 size={22} />
          </div>
          <div>
            <span>Building</span>
            <h2>{buildingCount}</h2>
          </div>
        </div>

        <div className="stores-stat-card">
          <div className="stores-stat-icon completed">
            <Store size={22} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTERS */}
      <div className="stores-toolbar">

        <div className="stores-search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search store, owner name, category or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="stores-status-filter"
        >
          <option value="ALL">All Stores</option>
          <option value="BUILDING">Building</option>
          <option value="COMPLETED">Completed</option>
        </select>

      </div>

      {/* STORE LIST */}
      <div className="stores-table-container">

        <div className="stores-table-heading">
          <h2>Registered Stores</h2>
          <span>{filteredStores.length} stores found</span>
        </div>

        {loading ? (
          <div className="stores-message">
            <RefreshCw className="stores-spinner" size={25} />
            <p>Loading stores...</p>
          </div>
        ) : error ? (
          <div className="stores-message error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={fetchStores}>Try Again</button>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="stores-message">
            <Store size={32} />
            <h3>No stores found</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="stores-table-scroll">
            <table className="admin-stores-table">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Shop Owner Name</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStores.map((store) => (
                  <tr key={store.id}>

                    <td>
                      <div className="store-table-info">
                        {store.logoUrl ? (
                          <img
                            src={store.logoUrl}
                            alt={store.storeName}
                            className="store-table-logo"
                          />
                        ) : (
                          <div className="store-table-logo-placeholder">
                            <Store size={20} />
                          </div>
                        )}

                        <div>
                          <strong>
                            {store.storeName || "Unnamed Store"}
                          </strong>

                          <small className="admin-store-table-public-id">
                            Store ID: {store.storePublicId || "Not available"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      {store.categoryName || "Not assigned"}
                    </td>

                    <td>
                      <div className="store-location-cell">
                        <MapPin size={15} />
                        {getLocation(store)}
                      </div>
                    </td>

                    <td>
                      <div className="admin-store-owner-cell">
                        <User size={15} />
                        <span>
                          {store.ownerName || "Not available"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`store-status-badge ${getStatusClass(
                          store.status
                        )}`}
                      >
                        {store.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td>{formatDate(store.createdAt)}</td>

                    <td>
                      <button
                        className="store-view-btn"
                        onClick={() => openStoreDetails(store.id)}
                        title="View store details"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* STORE DETAILS MODAL */}
      {(selectedStore || detailsLoading || detailsError) && (
        <div
          className="store-details-overlay"
          onClick={closeDetails}
        >
          <div
            className="store-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="store-details-header">
              <div>
                <h2>Store Details</h2>
                <p>Complete store information</p>
              </div>

              <button onClick={closeDetails} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="stores-message">
                <RefreshCw className="stores-spinner" size={25} />
                <p>Loading store details...</p>
              </div>
            ) : detailsError ? (
              <div className="stores-message error">
                <AlertCircle size={25} />
                <p>{detailsError}</p>
                <button onClick={closeDetails}>Close</button>
              </div>
            ) : selectedStore && (
              <div className="store-details-content">

                {selectedStore.coverImageUrl ? (
                  <img
                    src={selectedStore.coverImageUrl}
                    alt="Store cover"
                    className="store-details-cover"
                  />
                ) : (
                  <div className="store-details-cover-placeholder">
                    <Store size={40} />
                  </div>
                )}

                <div className="store-details-main">

                  {selectedStore.logoUrl ? (
                    <img
                      src={selectedStore.logoUrl}
                      alt="Store logo"
                      className="store-details-logo"
                    />
                  ) : (
                    <div className="store-details-logo-placeholder">
                      <Store size={27} />
                    </div>
                  )}

                  <div className="store-details-title">
                    <h3>{selectedStore.storeName}</h3>

                    <span
                      className={`store-status-badge ${getStatusClass(
                        selectedStore.status
                      )}`}
                    >
                      {selectedStore.status}
                    </span>
                  </div>

                  <p>
                    {selectedStore.description ||
                      "No description provided."}
                  </p>

                </div>

                {/* PUBLIC IDs */}
                <div className="store-details-public-ids">

                  <PublicIdDisplay
                    label="Store Public ID"
                    value={selectedStore.storePublicId}
                  />

                  <PublicIdDisplay
                    label="Shop Owner Public ID"
                    value={selectedStore.ownerPublicId}
                  />

                </div>

                {/* STORE AND OWNER INFORMATION */}
                <div className="store-details-grid">

                  <div className="store-detail-item">
                    <Tag size={18} />
                    <div>
                      <span>Category</span>
                      <strong>
                        {selectedStore.categoryName || "Not assigned"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <User size={18} />
                    <div>
                      <span>Shop Owner Name</span>
                      <strong>
                        {selectedStore.ownerName || "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <Mail size={18} />
                    <div>
                      <span>Shop Owner Email</span>
                      <strong>
                        {selectedStore.ownerEmail || "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <Phone size={18} />
                    <div>
                      <span>Store Phone Number</span>
                      <strong>
                        {selectedStore.phoneNumber || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <Mail size={18} />
                    <div>
                      <span>Shop Email</span>
                      <strong>
                        {selectedStore.storeEmail || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <CalendarDays size={18} />
                    <div>
                      <span>Created Date</span>
                      <strong>
                        {formatDate(selectedStore.createdAt)}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item full">
                    <MapPin size={18} />
                    <div>
                      <span>Address</span>
                      <strong>
                        {[
                          selectedStore.address,
                          selectedStore.city,
                          selectedStore.state,
                          selectedStore.postalCode,
                          selectedStore.country
                        ].filter(Boolean).join(", ") || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <MapPin size={18} />
                    <div>
                      <span>Latitude</span>
                      <strong>
                        {selectedStore.latitude ?? "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="store-detail-item">
                    <MapPin size={18} />
                    <div>
                      <span>Longitude</span>
                      <strong>
                        {selectedStore.longitude ?? "Not available"}
                      </strong>
                    </div>
                  </div>

                </div>

                {selectedStore.message && (
                  <div className="store-details-message">
                    <strong>Additional Message</strong>
                    <p>{selectedStore.message}</p>
                  </div>
                )}

                <div className="store-readonly-note">
                  <AlertCircle size={17} />
                  Store information is displayed in read-only mode.
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminStores;
