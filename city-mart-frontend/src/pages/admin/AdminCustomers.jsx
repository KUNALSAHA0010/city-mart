
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  AlertCircle,
  Copy,
  Check
} from "lucide-react";

import "./AdminCustomers.css";

const API_URL = "http://localhost:8080/api";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  // AUTHENTICATION HEADERS
  const getHeaders = () => {
    const token = localStorage.getItem("citymart_token");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/customers`,
        {
          method: "GET",
          headers: getHeaders()
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "You are not authorized to view customers."
            : "Failed to load customers."
        );
      }

      const data = await response.json();

      // DEBUG: CHECK BACKEND RESPONSE
      console.log("CUSTOMER API RESPONSE:", data);

      if (Array.isArray(data)) {
        data.forEach((customer) => {
          console.log("Customer:", {
            id: customer.id,
            publicId: customer.publicId,
            name: customer.name
          });
        });
      }

      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Customer loading error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // SEARCH CUSTOMERS
  const filteredCustomers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return customers;

    return customers.filter((customer) => {
      return (
        (customer.publicId || "").toLowerCase().includes(searchValue) ||
        String(customer.id ?? "").includes(searchValue) ||
        (customer.name || "").toLowerCase().includes(searchValue) ||
        (customer.email || "").toLowerCase().includes(searchValue) ||
        (customer.phoneNumber || "").toLowerCase().includes(searchValue)
      );
    });
  }, [customers, search]);

  // OPEN CUSTOMER DETAILS
  const openCustomerDetails = async (customerId) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedCustomer(null);

      const response = await fetch(
        `${API_URL}/admin/customers/${customerId}`,
        {
          method: "GET",
          headers: getHeaders()
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load customer details.");
      }

      const data = await response.json();

      // DEBUG: CHECK CUSTOMER DETAILS RESPONSE
      console.log("CUSTOMER DETAILS API RESPONSE:", data);

      setSelectedCustomer(data);
    } catch (err) {
      console.error("Customer details error:", err);
      setDetailsError(err.message || "Something went wrong.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // COPY PUBLIC ID
  const copyPublicId = async (publicId) => {
    if (!publicId) return;

    try {
      await navigator.clipboard.writeText(publicId);
      setCopiedId(publicId);

      setTimeout(() => {
        setCopiedId("");
      }, 2000);
    } catch (err) {
      console.error("Unable to copy public ID:", err);
    }
  };

  // FORMAT DATE
  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // CLOSE DETAILS MODAL
  const closeDetails = () => {
    setSelectedCustomer(null);
    setDetailsError("");
    setCopiedId("");
  };

  return (
    <div className="admin-customers-page">

      {/* PAGE HEADER */}
      <div className="admin-customers-header">
        <div>
          <span className="admin-customers-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Customer Management</h1>

          <p>
            View and manage information about registered City Mart customers.
          </p>
        </div>

        <button
          className="customers-refresh-btn"
          onClick={fetchCustomers}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "refresh-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="customers-stats-grid">

        <div className="customers-stat-card">
          <div className="customers-stat-icon">
            <Users size={22} />
          </div>

          <div>
            <span>Total Customers</span>
            <h2>{loading ? "—" : customers.length}</h2>
          </div>
        </div>

        <div className="customers-stat-card">
          <div className="customers-stat-icon">
            <UserRound size={22} />
          </div>

          <div>
            <span>Matching Customers</span>
            <h2>{loading ? "—" : filteredCustomers.length}</h2>
          </div>
        </div>

      </div>

      {/* CUSTOMER LIST */}
      <div className="customers-content-card">

        <div className="customers-list-header">
          <div>
            <h2>Registered Customers</h2>
            <p>
              Customer accounts registered on City Mart.
            </p>
          </div>

          {/* SEARCH */}
          <div className="customers-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search public ID, name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="customers-error">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button onClick={fetchCustomers}>
              Try again
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="customers-state">
            <RefreshCw size={25} className="refresh-spin" />
            <p>Loading customers...</p>
          </div>

        ) : error ? null : filteredCustomers.length === 0 ? (

          <div className="customers-state">
            <Users size={38} />
            <h3>No customers found</h3>

            <p>
              {search
                ? "Try another search term."
                : "Registered customers will appear here."}
            </p>
          </div>

        ) : (

          /* CUSTOMER TABLE */
          <div className="customers-table-wrapper">
            <table className="customers-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone Number</th>
                  <th>Registered On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>

                    <td>
                      <div className="customer-name-cell">

                        <div className="customer-avatar">
                          {(customer.name || "C")
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {customer.name || "Unnamed"}
                          </strong>

                          <span>
                            {customer.publicId || `#${customer.id}`}
                          </span>
                        </div>

                      </div>
                    </td>

                    <td>
                      {customer.email || "—"}
                    </td>

                    <td>
                      {customer.phoneNumber || "—"}
                    </td>

                    <td>
                      {formatDate(customer.registeredAt)}
                    </td>

                    <td>
                      <button
                        className="customer-view-btn"
                        onClick={() =>
                          openCustomerDetails(customer.id)
                        }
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

        {/* TABLE FOOTER */}
        {!loading && !error && filteredCustomers.length > 0 && (
          <div className="customers-table-footer">
            Showing {filteredCustomers.length} of{" "}
            {customers.length} customers
          </div>
        )}

      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {(detailsLoading || selectedCustomer || detailsError) && (
        <div
          className="customer-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="customer-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="customer-modal-header">
              <div>
                <span>CUSTOMER INFORMATION</span>
                <h2>Customer Details</h2>
              </div>

              <button
                className="customer-modal-close"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            {/* LOADING */}
            {detailsLoading ? (
              <div className="customers-state">
                <RefreshCw
                  size={25}
                  className="refresh-spin"
                />
                <p>Loading customer details...</p>
              </div>

            ) : detailsError ? (

              <div className="customers-error">
                <AlertCircle size={18} />
                {detailsError}
              </div>

            ) : selectedCustomer ? (

              <>

                {/* CUSTOMER PROFILE */}
                <div className="customer-details-profile">

                  <div className="customer-details-avatar">
                    {(selectedCustomer.name || "C")
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <h3>{selectedCustomer.name}</h3>

                  <span>
                    {selectedCustomer.publicId ||
                      `#${selectedCustomer.id}`}
                  </span>

                </div>

                {/* CUSTOMER PUBLIC ID */}
                <div className="customer-detail-item">
                  <UserRound size={19} />

                  <div>
                    <span>Customer Public ID</span>
                    <strong>
                      {selectedCustomer.publicId || "Not available"}
                    </strong>
                  </div>

                  {selectedCustomer.publicId && (
                    <button
                      type="button"
                      onClick={() =>
                        copyPublicId(selectedCustomer.publicId)
                      }
                      title="Copy customer ID"
                    >
                      {copiedId === selectedCustomer.publicId
                        ? <Check size={17} />
                        : <Copy size={17} />}
                    </button>
                  )}
                </div>

                {/* CUSTOMER INFORMATION */}
                <div className="customer-details-list">

                  <div className="customer-detail-item">
                    <Mail size={19} />

                    <div>
                      <span>Email Address</span>
                      <strong>
                        {selectedCustomer.email || "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="customer-detail-item">
                    <Phone size={19} />

                    <div>
                      <span>Phone Number</span>
                      <strong>
                        {selectedCustomer.phoneNumber ||
                          "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="customer-detail-item">
                    <CalendarDays size={19} />

                    <div>
                      <span>Registration Date</span>
                      <strong>
                        {formatDate(selectedCustomer.registeredAt)}
                      </strong>
                    </div>
                  </div>

                </div>

                {/* READ ONLY NOTE */}
                <div className="customer-readonly-note">
                  Customer information is displayed in read-only mode.
                </div>

              </>

            ) : null}

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminCustomers;
