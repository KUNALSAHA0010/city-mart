
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Store,
  Users,
  ShieldCheck,
  Clock,
  X,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from "lucide-react";

import "./AdminShopOwners.css";

const API_URL = "http://localhost:8080/api";

function AdminShopOwners() {
  const navigate = useNavigate();

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedOwner, setSelectedOwner] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const itemsPerPage = 8;

  // AUTHENTICATION HEADERS
  const getHeaders = () => {
    const token = sessionStorage.getItem("citymart_token");

    return {
      Authorization: `Bearer ${token}`
    };
  };

  // LOAD SHOP OWNERS
  const loadOwners = async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("citymart_token");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/admin/shop-owners`,
        {
          headers: getHeaders(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load shop owners.");
      }

      const data = await response.json();

      setOwners(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOwners();
  }, []);

  // VERIFICATION STATUS
  const getStatus = (owner) =>
    owner.verificationStatus || "INCOMPLETE";

  // SEARCH AND FILTER
  const filteredOwners = useMemo(() => {
    const query = search.trim().toLowerCase();

    return owners.filter((owner) => {
      const matchesSearch =
        !query ||
        (owner.publicId || "").toLowerCase().includes(query) ||
        (owner.name || "").toLowerCase().includes(query) ||
        (owner.email || "").toLowerCase().includes(query) ||
        (owner.phoneNumber || "").toLowerCase().includes(query) ||
        (owner.city || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        getStatus(owner) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [owners, search, statusFilter]);

  // PAGINATION
  const totalPages = Math.ceil(
    filteredOwners.length / itemsPerPage
  );

  const paginatedOwners = filteredOwners.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // STATISTICS
  const approvedCount = owners.filter(
    (owner) => getStatus(owner) === "APPROVED"
  ).length;

  const pendingCount = owners.filter(
    (owner) => getStatus(owner) === "PENDING"
  ).length;

  const incompleteCount = owners.filter(
    (owner) => getStatus(owner) === "INCOMPLETE"
  ).length;

  // OPEN OWNER DETAILS
  const openOwnerDetails = async (ownerId) => {
    setDetailLoading(true);
    setSelectedOwner(null);

    try {
      const token = sessionStorage.getItem("citymart_token");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/admin/shop-owners/${ownerId}`,
        {
          headers: getHeaders(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load owner details.");
      }

      const data = await response.json();
      setSelectedOwner(data);

    } catch (err) {
      alert(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  // CLOSE DETAILS
  const closeDetails = () => {
    setSelectedOwner(null);
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // STATUS CSS CLASS
  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "approved";

      case "PENDING":
        return "pending";

      case "REJECTED":
        return "rejected";

      default:
        return "incomplete";
    }
  };

  // CHANGE FILTER
  const changeFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  return (
    <div className="admin-shop-owners">

      {/* PAGE HEADER */}
      <div className="admin-owner-page-header">
        <div>
          <h1>Shop Owner Management</h1>
          <p>
            View and manage registered shop owner accounts.
          </p>
        </div>

        <button
          className="admin-owner-refresh"
          onClick={loadOwners}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="admin-owner-stats">

        <div className="admin-owner-stat-card">
          <div className="admin-owner-stat-icon total">
            <Users size={23} />
          </div>

          <div>
            <span>Total Owners</span>
            <h2>{loading ? "..." : owners.length}</h2>
          </div>
        </div>

        <div className="admin-owner-stat-card">
          <div className="admin-owner-stat-icon approved">
            <ShieldCheck size={23} />
          </div>

          <div>
            <span>Approved</span>
            <h2>{loading ? "..." : approvedCount}</h2>
          </div>
        </div>

        <div className="admin-owner-stat-card">
          <div className="admin-owner-stat-icon pending">
            <Clock size={23} />
          </div>

          <div>
            <span>Pending</span>
            <h2>{loading ? "..." : pendingCount}</h2>
          </div>
        </div>

        <div className="admin-owner-stat-card">
          <div className="admin-owner-stat-icon incomplete">
            <Store size={23} />
          </div>

          <div>
            <span>Incomplete</span>
            <h2>{loading ? "..." : incompleteCount}</h2>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-owner-toolbar">

        <div className="admin-owner-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search ID, name, email, phone or city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />

          {search && (
            <button
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
            >
              <X size={17} />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => changeFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="PENDING">Pending</option>
          <option value="REJECTED">Rejected</option>
          <option value="INCOMPLETE">Incomplete</option>
        </select>

      </div>

      {/* OWNER TABLE */}
      <div className="admin-owner-table-card">

        <div className="admin-owner-table-heading">
          <div>
            <h2>Registered Shop Owners</h2>
            <p>
              {filteredOwners.length} owner
              {filteredOwners.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {error && (
          <div className="admin-owner-error">
            {error}
            <button onClick={loadOwners}>Try Again</button>
          </div>
        )}

        {loading ? (
          <div className="admin-owner-empty">
            Loading shop owners...
          </div>
        ) : !error && paginatedOwners.length === 0 ? (
          <div className="admin-owner-empty">
            <Users size={38} />
            <h3>No shop owners found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        ) : !error ? (
          <div className="admin-owner-table-wrapper">
            <table className="admin-owner-table">

              <thead>
                <tr>
                  <th>Shop Owner</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th>Verification</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {paginatedOwners.map((owner) => (
                  <tr key={owner.ownerId}>

                    <td>
                      <div className="admin-owner-identity">

                        {owner.profileImageUrl ? (
                          <img
                            src={owner.profileImageUrl}
                            alt={owner.name}
                          />
                        ) : (
                          <div className="admin-owner-avatar">
                            {(owner.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <strong>{owner.name}</strong>
                          <span>
                            ID: {owner.publicId || `#${owner.ownerId}`}
                          </span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <div className="admin-owner-contact">
                        <span>{owner.email}</span>
                        <small>
                          {owner.phoneNumber || "No phone"}
                        </small>
                      </div>
                    </td>

                    <td>
                      <span className="admin-owner-location">
                        {owner.city || "—"}
                        {owner.state ? `, ${owner.state}` : ""}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-owner-status ${getStatusClass(
                          getStatus(owner)
                        )}`}
                      >
                        {getStatus(owner)}
                      </span>
                    </td>

                    <td>
                      {formatDate(owner.registeredAt)}
                    </td>

                    <td>
                      <button
                        className="admin-owner-view-button"
                        onClick={() =>
                          openOwnerDetails(owner.ownerId)
                        }
                      >
                        View Details
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        ) : null}

        {/* PAGINATION */}
        {!loading && !error && filteredOwners.length > 0 && (
          <div className="admin-owner-pagination">

            <span>
              Showing{" "}
              {(currentPage - 1) * itemsPerPage + 1}
              {" "}to{" "}
              {Math.min(
                currentPage * itemsPerPage,
                filteredOwners.length
              )}
              {" "}of {filteredOwners.length}
            </span>

            <div>
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => page - 1)
                }
              >
                <ChevronLeft size={18} />
              </button>

              <span>
                {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) => page + 1)
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>

          </div>
        )}

      </div>

      {/* OWNER DETAILS MODAL */}
      {(selectedOwner || detailLoading) && (
        <div
          className="admin-owner-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="admin-owner-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="admin-owner-modal-header">
              <h2>Shop Owner Details</h2>

              <button onClick={closeDetails}>
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="admin-owner-empty">
                Loading owner details...
              </div>
            ) : selectedOwner && (
              <>

                <div className="admin-owner-modal-profile">

                  {selectedOwner.profileImageUrl ? (
                    <img
                      src={selectedOwner.profileImageUrl}
                      alt={selectedOwner.name}
                    />
                  ) : (
                    <div className="admin-owner-modal-avatar">
                      {(selectedOwner.name || "U")
                        .charAt(0).toUpperCase()}
                    </div>
                  )}

                  <h3>{selectedOwner.name}</h3>

                  <p>
                    Shop Owner ID:{" "}
                    {selectedOwner.publicId ||
                      `#${selectedOwner.ownerId}`}
                  </p>

                  <span
                    className={`admin-owner-status ${getStatusClass(
                      getStatus(selectedOwner)
                    )}`}
                  >
                    {getStatus(selectedOwner)}
                  </span>

                </div>

                <div className="admin-owner-detail-grid">

                  <div>
                    <Mail />
                    <section>
                      <label>Email Address</label>
                      <p>
                        {selectedOwner.email || "Not available"}
                      </p>
                    </section>
                  </div>

                  <div>
                    <Phone />
                    <section>
                      <label>Phone Number</label>
                      <p>
                        {selectedOwner.phoneNumber || "Not available"}
                      </p>
                    </section>
                  </div>

                  <div>
                    <MapPin />
                    <section>
                      <label>Address</label>
                      <p>
                        {[
                          selectedOwner.address,
                          selectedOwner.city,
                          selectedOwner.state,
                          selectedOwner.postalCode,
                          selectedOwner.country
                        ].filter(Boolean).join(", ") || "Not available"}
                      </p>
                    </section>
                  </div>

                  <div>
                    <CalendarDays />
                    <section>
                      <label>Registration Date</label>
                      <p>
                        {formatDate(selectedOwner.registeredAt)}
                      </p>
                    </section>
                  </div>

                  <div>
                    <ShieldCheck />
                    <section>
                      <label>Email Verification</label>
                      <p>
                        {selectedOwner.emailVerified
                          ? "Verified"
                          : "Not verified"}
                      </p>
                    </section>
                  </div>

                  <div>
                    <Phone />
                    <section>
                      <label>Phone Verification</label>
                      <p>
                        {selectedOwner.phoneVerified
                          ? "Verified"
                          : "Not verified"}
                      </p>
                    </section>
                  </div>

                </div>

                <div className="admin-owner-modal-footer">
                  <button
                    onClick={() => {
                      navigate("/admin/verifications");
                      closeDetails();
                    }}
                  >
                    Open Verification Module
                  </button>
                </div>

              </>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminShopOwners;
