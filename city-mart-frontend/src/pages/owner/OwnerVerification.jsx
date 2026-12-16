
import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import {
  ShieldCheck,
  Mail,
  Phone,
  Upload,
  CheckCircle,
  Clock,
  ArrowLeft,
  FileCheck,
  Eye,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import "./OwnerVerification.css";

const API_URL = "http://localhost:8080/api";

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed.");
  }

  return data;
}

function createImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);
    image.src = url;
  });
}

async function getCroppedFile(imageUrl, cropPixels, originalName) {
  const image = await createImage(imageUrl);
  const canvas = document.createElement("canvas");

  canvas.width = cropPixels.width;
  canvas.height = cropPixels.height;

  const context = canvas.getContext("2d");

  context.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    cropPixels.width,
    cropPixels.height
  );

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.95)
  );

  if (!blob) {
    throw new Error("Unable to crop this image.");
  }

  return new File(
    [blob],
    originalName.replace(/\.[^.]+$/, ".jpg"),
    { type: "image/jpeg" }
  );
}

function OwnerVerification() {
  const token = sessionStorage.getItem("citymart_token");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [emailMessage, setEmailMessage] = useState("");
  const [emailMessageType, setEmailMessageType] = useState("info");

  const [documentMessage, setDocumentMessage] = useState("");
  const [documentMessageType, setDocumentMessageType] = useState("info");

  const [pageMessage, setPageMessage] = useState("");

  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(true);

  const [verificationStatus, setVerificationStatus] =
    useState("INCOMPLETE");

  const [rejectionReason, setRejectionReason] = useState("");

  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);

  const [idType, setIdType] = useState("");
  const [idDocument, setIdDocument] = useState(null);
  const [documentSubmitted, setDocumentSubmitted] = useState(false);

  const [showUploadForm, setShowUploadForm] = useState(false);

  // Crop editor
  const [cropImageUrl, setCropImageUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [originalImageName, setOriginalImageName] = useState("");

  // Confirmation and rejection popups
  const [showSubmitConfirmation, setShowSubmitConfirmation] =
    useState(false);
  const [showIssuePopup, setShowIssuePopup] = useState(false);

  const showEmailMessage = (text, type = "info") => {
    setEmailMessage(text);
    setEmailMessageType(type);
  };

  const showDocumentMessage = (text, type = "info") => {
    setDocumentMessage(text);
    setDocumentMessageType(type);
  };

  useEffect(() => {
    return () => {
      if (cropImageUrl) {
        URL.revokeObjectURL(cropImageUrl);
      }
    };
  }, [cropImageUrl]);

  // LOAD PROFILE
  const loadProfile = async () => {
    const response = await fetch(`${API_URL}/shop-owner/profile`, {
      credentials: "include",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await readResponse(response);

    setEmail(data.email || "");
    setPhoneNumber(data.phoneNumber || "");
    setEmailVerified(data.emailVerified === true);

    // Temporary development-only mobile verification bypass.
    setPhoneVerified(true);

    setVerificationStatus(data.verificationStatus || "INCOMPLETE");
    setIdType(data.idType || "");
    setRejectionReason(data.rejectionReason || "");

    setDocumentSubmitted(data.identityDocumentUploaded === true);
  };

  useEffect(() => {
    if (!token) {
      setPageMessage("Please log in to access owner verification.");
      setLoading(false);
      return;
    }

    let active = true;

    fetch(`${API_URL}/shop-owner/profile`, {
      credentials: "include",
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(readResponse)
      .then((data) => {
        if (!active) return;

        setEmail(data.email || "");
        setPhoneNumber(data.phoneNumber || "");
        setEmailVerified(data.emailVerified === true);
        setPhoneVerified(true);

        setVerificationStatus(data.verificationStatus || "INCOMPLETE");
        setIdType(data.idType || "");
        setRejectionReason(data.rejectionReason || "");
        setDocumentSubmitted(data.identityDocumentUploaded === true);
      })
      .catch((error) => {
        if (active) setPageMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  // EMAIL OTP - PRESERVED
  const sendEmailOtp = async () => {
    setBusy(true);
    setEmailMessage("");

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/email/send-otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await readResponse(response);

      setEmailOtpSent(true);
      showEmailMessage("Email OTP sent. Please check your inbox.", "success");
    } catch (error) {
      showEmailMessage(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const verifyEmailOtp = async () => {
    if (!/^\d{6}$/.test(emailOtp)) {
      showEmailMessage("Enter the 6-digit email OTP.", "error");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/email/verify-otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ otp: emailOtp })
        }
      );

      await readResponse(response);

      setEmailVerified(true);
      setEmailOtp("");
      setEmailOtpSent(false);

      showEmailMessage("Email verified successfully.", "success");
    } catch (error) {
      showEmailMessage(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // SELECT DOCUMENT
  const handleDocumentSelection = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";

    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setIdDocument(null);
      showDocumentMessage(
        "Choose a PDF, JPG or PNG file smaller than 5 MB.",
        "error"
      );
      return;
    }

    if (!idType) {
      showDocumentMessage("Please select your document type first.", "error");
      return;
    }

    if (!emailVerified) {
      showDocumentMessage("Please verify your email before uploading.", "error");
      return;
    }

    setDocumentMessage("");

    // PDF bypasses crop editor.
    if (file.type === "application/pdf") {
      setIdDocument(file);
      setShowSubmitConfirmation(true);
      return;
    }

    // JPG and PNG open crop editor.
    setOriginalImageName(file.name);
    setIdDocument(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCropImageUrl(URL.createObjectURL(file));
  };

  const onCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  // DONE IN CROP EDITOR
  const finishCropping = async () => {
    if (!cropImageUrl || !croppedAreaPixels) {
      showDocumentMessage("Please wait for the image to load.", "error");
      return;
    }

    setBusy(true);

    try {
      const croppedFile = await getCroppedFile(
        cropImageUrl,
        croppedAreaPixels,
        originalImageName
      );

      setIdDocument(croppedFile);
      setCropImageUrl(null);
      setShowSubmitConfirmation(true);
    } catch (error) {
      showDocumentMessage(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // UPLOAD AFTER CONFIRMATION
  const uploadIdentityDocument = async () => {
    if (!idType || !idDocument) {
      showDocumentMessage(
        "Please select your document type and document.",
        "error"
      );
      setShowSubmitConfirmation(false);
      return;
    }

    if (!emailVerified) {
      showDocumentMessage("Please verify your email first.", "error");
      setShowSubmitConfirmation(false);
      return;
    }

    const formData = new FormData();
    formData.append("document", idDocument);
    formData.append("idType", idType);

    setBusy(true);
    setShowSubmitConfirmation(false);

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/identity-document`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      await readResponse(response);

      setIdDocument(null);
      setShowUploadForm(false);

      await loadProfile();

      showDocumentMessage(
        "Document uploaded successfully. Awaiting admin approval.",
        "success"
      );
    } catch (error) {
      showDocumentMessage(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // REVIEW PRIVATE DOCUMENT
  const reviewDocument = async () => {
    setBusy(true);
    setDocumentMessage("");

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/identity-document`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || "Unable to review document."
        );
      }

      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);
      const newWindow = window.open(fileUrl, "_blank");

      if (!newWindow) {
        URL.revokeObjectURL(fileUrl);
        throw new Error("Please allow pop-ups to review your document.");
      }

      showDocumentMessage("Your submitted document has been opened.", "success");

      newWindow.addEventListener("beforeunload", () => {
        URL.revokeObjectURL(fileUrl);
      });
    } catch (error) {
      showDocumentMessage(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // STATUS
  const statusLabels = {
    INCOMPLETE: "Not Submitted",
    PENDING: "Pending Review",
    APPROVED: "Verified",
    REJECTED: "Rejected"
  };

  const statusLabel =
    statusLabels[verificationStatus] || verificationStatus;

  const isApproved = verificationStatus === "APPROVED";
  const isPending = verificationStatus === "PENDING";
  const isRejected = verificationStatus === "REJECTED";

  const canUpload =
    !isPending &&
    !isApproved &&
    (!isRejected || showUploadForm);

  const documentChecklistComplete = documentSubmitted;

  return (
    <div className="owner-verification-page">
      <div className="owner-verification-container">

        <Link to="/shop-owner/dashboard" className="profile-back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <header className="owner-verification-heading">
          <div className="verification-heading-icon">
            <ShieldCheck size={28} />
          </div>

          <div>
            <p className="profile-eyebrow">CITY MART ACCOUNT SECURITY</p>
            <h1>Owner Verification</h1>
            <p>
              Verify your contact details and submit your identity document.
            </p>
          </div>
        </header>

        {pageMessage && (
          <div className="profile-message error">{pageMessage}</div>
        )}

        {loading ? (
          <div className="profile-message info">
            Loading verification details...
          </div>
        ) : (
          <>
            <section className="verification-status-card">
              <div>
                <span className="verification-card-label">
                  Identity review status
                </span>
                <h2>{statusLabel}</h2>
              </div>

              <span
                className={`verification-status-icon ${
                  isApproved ? "success" : ""
                }`}
              >
                {isApproved ? (
                  <CheckCircle size={28} />
                ) : (
                  <Clock size={28} />
                )}
              </span>
            </section>

            {/* EMAIL */}
            <section className="verification-section">
              <div className="verification-section-heading">
                <Mail size={21} />
                <div>
                  <h2>Email Verification</h2>
                  <p>
                    Verify the email address registered to your account.
                  </p>
                </div>
              </div>

              <div className="verification-contact">
                <input value={email} readOnly />
                <span className={emailVerified ? "verified-label" : "unverified-label"}>
                  {emailVerified ? "Verified" : "Not verified"}
                </span>
              </div>

              {!emailVerified && (
                <>
                  <button
                    type="button"
                    className="verification-action-btn"
                    onClick={sendEmailOtp}
                    disabled={busy || !email}
                  >
                    {busy ? "Please wait..." : "Send Email OTP"}
                  </button>

                  {emailOtpSent && (
                    <div className="verification-otp-row">
                      <input
                        value={emailOtp}
                        onChange={(event) =>
                          setEmailOtp(
                            event.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="Enter 6-digit email OTP"
                        inputMode="numeric"
                      />
                      <button
                        type="button"
                        onClick={verifyEmailOtp}
                        disabled={busy}
                      >
                        Verify Email
                      </button>
                    </div>
                  )}
                </>
              )}

              {emailMessage && (
                <div className={`profile-message ${emailMessageType}`}>
                  {emailMessage}
                </div>
              )}
            </section>

            {/* PHONE */}
            <section className="verification-section">
              <div className="verification-section-heading">
                <Phone size={21} />
                <div>
                  <h2>Phone Verification</h2>
                  <p>
                    Your registered mobile number is automatically verified
                    during development.
                  </p>
                </div>
              </div>

              <div className="verification-contact">
                <input value={phoneNumber} readOnly />
                <span className="verified-label">
                  <CheckCircle size={15} />
                  Verified
                </span>
              </div>
            </section>

            {/* ID DOCUMENT */}
            <section className="verification-section">
              <div className="verification-section-heading">
                <FileCheck size={21} />
                <div>
                  <h2>Government Identity Document</h2>
                  <p>
                    Upload a government-issued document for identity review.
                  </p>
                </div>
              </div>

              {documentSubmitted && (
                <div className="document-submitted-status">
                  <CheckCircle size={19} />
                  Identity document submitted successfully.
                </div>
              )}

              {isPending && (
                <div className="verification-pending-note">
                  <Clock size={19} />
                  Your document is awaiting admin approval. You can review
                  your submitted document below.
                </div>
              )}

              {isApproved && (
                <div className="verification-approved-note">
                  <CheckCircle size={19} />
                  Your identity has been approved. You can review your
                  submitted document below.
                </div>
              )}

              {isRejected && (
                <div className="verification-rejected-note">
                  <AlertCircle size={19} />
                  Your identity verification was rejected. Please review
                  the issue and upload a corrected document.
                </div>
              )}

              {canUpload && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();

                    if (!idDocument) {
                      showDocumentMessage(
                        "Please choose your identity document.",
                        "error"
                      );
                      return;
                    }

                    setShowSubmitConfirmation(true);
                  }}
                >
                  <label
                    className="verification-field-label"
                    htmlFor="id-type"
                  >
                    Document type
                  </label>

                  <select
                    id="id-type"
                    value={idType}
                    onChange={(event) => setIdType(event.target.value)}
                    required
                  >
                    <option value="">Select document type</option>
                    <option value="AADHAAR">Aadhaar Card</option>
                    <option value="VOTER_ID">Voter ID</option>
                    <option value="DRIVING_LICENSE">Driving Licence</option>
                    <option value="PASSPORT">Passport</option>
                  </select>

                  <label className="verification-upload-area">
                    <Upload size={27} />
                    <strong>
                      {idDocument
                        ? idDocument.name
                        : "Choose identity document"}
                    </strong>
                    <span>PDF, JPG or PNG · Maximum 5 MB</span>

                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      hidden
                      onChange={handleDocumentSelection}
                    />
                  </label>

                  <p className="verification-security-note">
                    <ShieldCheck size={17} />
                    Your identity document is stored privately and is
                    accessible only through authorized access.
                  </p>

                  <button
                    type="submit"
                    className="verification-submit-btn"
                    disabled={busy || !idDocument}
                  >
                    Submit for Approval
                  </button>
                </form>
              )}

              {documentSubmitted && (
                <div className="document-action-buttons">
                  <button
                    type="button"
                    className="verification-action-btn"
                    onClick={reviewDocument}
                    disabled={busy}
                  >
                    <Eye size={17} />
                    Review Document
                  </button>

                  {isRejected && !showUploadForm && (
                    <button
                      type="button"
                      className="verification-action-btn"
                      onClick={() => {
                        setShowUploadForm(true);
                        setIdDocument(null);
                        showDocumentMessage("", "info");
                      }}
                    >
                      <RefreshCw size={17} />
                      Upload Again
                    </button>
                  )}

                  {isRejected && (
                    <button
                      type="button"
                      className="verification-action-btn"
                      onClick={() => setShowIssuePopup(true)}
                    >
                      <AlertCircle size={17} />
                      Issue
                    </button>
                  )}
                </div>
              )}

              {documentMessage && (
                <div className={`profile-message ${documentMessageType}`}>
                  {documentMessage}
                </div>
              )}
            </section>

            {/* CHECKLIST */}
            <section className="verification-checklist">
              <h2>Verification Checklist</h2>

              <div className={emailVerified ? "checklist-completed" : "checklist-pending"}>
                <span>Email verification</span>
                {emailVerified ? <CheckCircle /> : <Clock />}
              </div>

              <div className="checklist-completed">
                <span>Phone verification</span>
                <CheckCircle />
              </div>

              <div className={documentChecklistComplete ? "checklist-completed" : "checklist-pending"}>
                <span>Identity document submitted</span>
                {documentChecklistComplete ? <CheckCircle /> : <Clock />}
              </div>

              <div className={isApproved ? "checklist-completed" : "checklist-pending"}>
                <span>Owner verification approval</span>
                {isApproved ? <CheckCircle /> : <Clock />}
              </div>
            </section>
          </>
        )}
      </div>

      {/* IMAGE CROP MODAL */}
      {cropImageUrl && (
        <div className="crop-modal-overlay">
          <div className="crop-modal">
            <div className="crop-modal-header">
              <div>
                <h2>Crop Identity Document</h2>
                <p>Adjust the image so the document is clearly visible.</p>
              </div>

              <button
                type="button"
                className="crop-close-btn"
                onClick={() => setCropImageUrl(null)}
              >
                ×
              </button>
            </div>

            <div className="crop-container">
              <Cropper
                image={cropImageUrl}
                crop={crop}
                zoom={zoom}
                aspect={1.586}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                showGrid
              />
            </div>

            <div className="crop-zoom-control">
              <label>Zoom</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
              />
            </div>

            <div className="crop-modal-actions">
              <button
                type="button"
                className="crop-cancel-btn"
                onClick={() => setCropImageUrl(null)}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                type="button"
                className="crop-save-btn"
                onClick={finishCropping}
                disabled={busy}
              >
                {busy ? "Processing..." : "Done"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBMISSION CONFIRMATION */}
      {showSubmitConfirmation && (
        <div className="crop-modal-overlay">
          <div className="crop-modal verification-confirm-modal">
            <div className="crop-modal-header">
              <div>
                <h2>Submit Identity Document?</h2>
                <p>
                  Are you sure you want to submit this document for admin
                  approval?
                </p>
              </div>
            </div>

            <div className="verification-confirm-file">
              <FileCheck size={22} />
              <span>{idDocument?.name}</span>
            </div>

            <p className="verification-confirm-warning">
              After submission, you cannot replace the document while
              your application is pending review.
            </p>

            <div className="crop-modal-actions">
              <button
                type="button"
                className="crop-cancel-btn"
                onClick={() => setShowSubmitConfirmation(false)}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                type="button"
                className="crop-save-btn"
                onClick={uploadIdentityDocument}
                disabled={busy}
              >
                {busy ? "Submitting..." : "Confirm & Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION ISSUE POPUP */}
      {showIssuePopup && (
        <div className="crop-modal-overlay">
          <div className="crop-modal verification-confirm-modal">
            <div className="crop-modal-header">
              <div>
                <h2>Verification Issue</h2>
                <p>Reason provided by the administrator:</p>
              </div>

              <button
                type="button"
                className="crop-close-btn"
                onClick={() => setShowIssuePopup(false)}
              >
                ×
              </button>
            </div>

            <div className="verification-rejection-reason">
              <AlertCircle size={21} />
              <p>
                {rejectionReason ||
                  "No rejection reason was provided. Please contact support."}
              </p>
            </div>

            <div className="crop-modal-actions">
              <button
                type="button"
                className="crop-save-btn"
                onClick={() => setShowIssuePopup(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerVerification;
