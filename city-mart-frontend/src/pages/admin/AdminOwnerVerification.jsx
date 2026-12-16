
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  X,
  LoaderCircle
} from "lucide-react";

import "./AdminOwnerVerification.css";

const API_URL = "http://localhost:8080/api";

function AdminOwnerVerification() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedOwner, setSelectedOwner] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [documentUrl, setDocumentUrl] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [documentLoading, setDocumentLoading] = useState(false);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // AUTHENTICATION HEADERS
  const getHeaders = (includeContentType = true) => {
    const token = sessionStorage.getItem("citymart_token");

    if (!token) {
      throw new Error(
        "Authentication token not found. Please log in again."
      );
    }

    return {
      Authorization: `Bearer ${token}`,
      ...(includeContentType && {
        "Content-Type": "application/json"
      })
    };
  };

  // LOAD APPLICATIONS
  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/shop-owner-verifications/pending`,
        {
          headers: getHeaders(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load verification applications.");
      }

      const data = await response.json();
      setApplications(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  // SEARCH APPLICATIONS BY NAME, CONTACT, OWNER ID OR PUBLIC ID
  const filteredApplications = applications.filter((owner) => {
    const query = search.toLowerCase().trim();

    return (
      (owner.name || "").toLowerCase().includes(query) ||
      (owner.email || "").toLowerCase().includes(query) ||
      (owner.phoneNumber || "").toLowerCase().includes(query) ||
      String(owner.userId || "").toLowerCase().includes(query) ||
      (owner.publicId || "").toLowerCase().includes(query)
    );
  });

  // OPEN OWNER DETAILS
  const openDetails = async (userId) => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/admin/shop-owner-verifications/${userId}`,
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
      setShowDetails(true);
      setDocumentUrl("");
      setDocumentType("");

    } catch (err) {
      setError(err.message);
    }
  };

  // CLOSE DETAILS
  const closeDetails = () => {
    if (documentUrl) {
      URL.revokeObjectURL(documentUrl);
    }

    setDocumentUrl("");
    setDocumentType("");
    setSelectedOwner(null);
    setShowDetails(false);
  };

  // OPEN IDENTITY DOCUMENT
  const openDocument = async () => {
    if (!selectedOwner) return;

    try {
      setDocumentLoading(true);

      if (documentUrl) {
        URL.revokeObjectURL(documentUrl);
        setDocumentUrl("");
      }

      const response = await fetch(
        `${API_URL}/admin/shop-owner-verifications/${selectedOwner.userId}/document`,
        {
          headers: getHeaders(false),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load identity document.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setDocumentUrl(url);
      setDocumentType(blob.type || "");

    } catch (err) {
      setError(err.message);
    } finally {
      setDocumentLoading(false);
    }
  };

  // APPROVE OWNER
  const approveOwner = async () => {
    if (!selectedOwner) return;

    if (!window.confirm(
      `Approve verification for ${selectedOwner.name}?`
    )) return;

    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/shop-owner-verifications/${selectedOwner.userId}/approve`,
        {
          method: "PUT",
          headers: getHeaders(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to approve application.");
      }

      closeDetails();
      await loadApplications();

      window.alert("Owner verification approved successfully.");

    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // REJECT OWNER
  const rejectOwner = async () => {
    if (!selectedOwner) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      window.alert("Please enter a rejection reason.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/shop-owner-verifications/${selectedOwner.userId}/reject`,
        {
          method: "PUT",
          headers: getHeaders(),
          credentials: "include",
          body: JSON.stringify({ reason })
        }
      );

      if (!response.ok) {
        throw new Error("Unable to reject application.");
      }

      setShowRejectModal(false);
      setRejectionReason("");

      closeDetails();
      await loadApplications();

      window.alert("Owner verification rejected successfully.");

    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="admin-owner-verification">

      <div className="aov-header">
        <div>
          <h1>Owner Verification</h1>
          <p>Review shop owner identity verification applications.</p>
        </div>

        <button
          className="aov-refresh"
          onClick={loadApplications}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="aov-summary">
        <div className="aov-summary-icon">
          <Clock size={24} />
        </div>

        <div>
          <span>Pending Applications</span>
          <h2>{applications.length}</h2>
        </div>
      </div>

      <div className="aov-toolbar">
        <div className="aov-search">
          <Search size={19} />
          <input
            placeholder="Search by name, email, phone, Owner ID or Public ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="aov-error">{error}</div>
      )}

      {loading ? (
        <div className="aov-empty">
          <LoaderCircle className="aov-spinner" size={28} />
          <p>Loading applications...</p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="aov-empty">
          <CheckCircle size={42} />
          <h3>No pending applications</h3>
          <p>
            {search
              ? "No matching applications found."
              : "There are currently no pending applications."}
          </p>
        </div>
      ) : (
        <div className="aov-table-wrapper">
          <table className="aov-table">
            <thead>
              <tr>
                <th>Shop Owner</th>
                <th>Contact</th>
                <th>ID Type</th>
                <th>Document</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredApplications.map((owner) => (
                <tr key={owner.userId}>
                  <td>
                    <div className="aov-owner">
                      {owner.profileImageUrl ? (
                        <img
                          src={owner.profileImageUrl}
                          alt={owner.name}
                        />
                      ) : (
                        <div className="aov-avatar">
                          <User size={19} />
                        </div>
                      )}

                      <div>
                        <strong>{owner.name}</strong>
                        <small>Owner ID: {owner.userId}</small>
                        <small>
                          Public ID: {owner.publicId || "Not available"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="aov-contact">
                      <span>
                        <Mail size={14} />
                        {owner.email}
                      </span>
                      <span>
                        <Phone size={14} />
                        {owner.phoneNumber || "Not provided"}
                      </span>
                    </div>
                  </td>

                  <td>{owner.idType || "Not provided"}</td>

                  <td>
                    {owner.identityDocumentUploaded ? (
                      <span className="aov-document">
                        <FileText size={15} /> Uploaded
                      </span>
                    ) : (
                      <span className="aov-missing">Not uploaded</span>
                    )}
                  </td>

                  <td>{formatDate(owner.submittedAt)}</td>

                  <td>
                    <span className="aov-status">
                      {owner.verificationStatus}
                    </span>
                  </td>

                  <td>
                    <button
                      className="aov-review"
                      onClick={() => openDetails(owner.userId)}
                    >
                      <Eye size={16} /> Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showDetails && selectedOwner && (
        <div className="aov-overlay">
          <div className="aov-modal">

            <div className="aov-modal-header">
              <div>
                <h2>Verification Application</h2>
                <p>Review the owner's submitted information.</p>
              </div>

              <button className="aov-close" onClick={closeDetails}>
                <X size={21} />
              </button>
            </div>

            <div className="aov-modal-body">

              <div className="aov-profile">
                {selectedOwner.profileImageUrl ? (
                  <img
                    src={selectedOwner.profileImageUrl}
                    alt={selectedOwner.name}
                  />
                ) : (
                  <div className="aov-profile-placeholder">
                    <User size={30} />
                  </div>
                )}

                <div>
                  <h3>{selectedOwner.name}</h3>

                  <p>
                    Owner ID: {selectedOwner.userId}
                  </p>

                  <p>
                    Public ID: {selectedOwner.publicId || "Not available"}
                  </p>

                  <span className="aov-status">
                    {selectedOwner.verificationStatus}
                  </span>
                </div>
              </div>

              <div className="aov-details-grid">

                <div>
                  <label>Email Address</label>
                  <p>
                    <Mail size={15} />
                    {selectedOwner.email}
                  </p>
                </div>

                <div>
                  <label>Phone Number</label>
                  <p>
                    <Phone size={15} />
                    {selectedOwner.phoneNumber || "Not provided"}
                  </p>
                </div>

                <div className="aov-full">
                  <label>Residential Address</label>
                  <p>
                    <MapPin size={15} />
                    {[
                      selectedOwner.address,
                      selectedOwner.city,
                      selectedOwner.state,
                      selectedOwner.postalCode,
                      selectedOwner.country
                    ].filter(Boolean).join(", ") || "Not provided"}
                  </p>
                </div>

                <div>
                  <label>Identity Document Type</label>
                  <p>{selectedOwner.idType || "Not provided"}</p>
                </div>

                <div>
                  <label>Submitted At</label>
                  <p>{formatDate(selectedOwner.submittedAt)}</p>
                </div>

              </div>

              <div className="aov-document-section">
                <div>
                  <h3>Identity Document</h3>
                  <p>
                    {selectedOwner.identityDocumentUploaded
                      ? "Identity document uploaded."
                      : "No identity document uploaded."}
                  </p>
                </div>

                {selectedOwner.identityDocumentUploaded && (
                  <button
                    className="aov-document-btn"
                    onClick={openDocument}
                    disabled={documentLoading}
                  >
                    {documentLoading ? (
                      <LoaderCircle
                        size={17}
                        className="aov-spinner"
                      />
                    ) : (
                      <Eye size={17} />
                    )}
                    View Document
                  </button>
                )}
              </div>

              {documentUrl && (
                <div className="aov-document-preview">
                  {documentType.includes("pdf") ? (
                    <iframe
                      src={documentUrl}
                      title="Identity document"
                    />
                  ) : documentType.startsWith("image/") ? (
                    <img
                      src={documentUrl}
                      alt="Identity document"
                    />
                  ) : (
                    <a
                      href={documentUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open document
                    </a>
                  )}
                </div>
              )}

            </div>

            <div className="aov-actions">
              <button
                className="aov-reject"
                onClick={() => {
                  setRejectionReason("");
                  setShowRejectModal(true);
                }}
                disabled={actionLoading}
              >
                <XCircle size={17} /> Reject
              </button>

              <button
                className="aov-approve"
                onClick={approveOwner}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <LoaderCircle
                    size={17}
                    className="aov-spinner"
                  />
                ) : (
                  <CheckCircle size={17} />
                )}
                Approve
              </button>
            </div>

          </div>
        </div>
      )}

      {showRejectModal && selectedOwner && (
        <div className="aov-overlay aov-reject-overlay">
          <div className="aov-reject-modal">

            <div className="aov-modal-header">
              <div>
                <h2>Reject Application</h2>
                <p>Provide a reason for rejection.</p>
              </div>

              <button
                className="aov-close"
                onClick={() => setShowRejectModal(false)}
                disabled={actionLoading}
              >
                <X size={21} />
              </button>
            </div>

            <label htmlFor="aov-reason">Rejection Reason</label>

            <textarea
              id="aov-reason"
              rows="5"
              placeholder="Enter the reason for rejecting this application..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />

            <div className="aov-reject-actions">
              <button
                className="aov-cancel"
                onClick={() => setShowRejectModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                className="aov-reject-confirm"
                onClick={rejectOwner}
                disabled={actionLoading}
              >
                {actionLoading ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminOwnerVerification;
