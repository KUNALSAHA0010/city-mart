
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cropper from "react-easy-crop";

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  FileText,
  Camera,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Save,
  LoaderCircle
} from "lucide-react";

import "./OwnerVerification.css";

const API_URL = "http://localhost:8080/api";

const initialProfile = {
  userId: "",
  name: "",
  email: "",
  phoneNumber: "",
  profileImageUrl: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  idType: "",
  emailVerified: false,
  phoneVerified: false,
  identityDocumentUploaded: false,
  verificationStatus: "INCOMPLETE",
  rejectionReason: "",
  createdAt: "",
  updatedAt: ""
};

// Load an image for cropping.
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);

    image.src = url;
  });

// Generate a cropped image using canvas.
const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported.");
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  context.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not crop image."));
        }
      },
      "image/jpeg",
      0.92
    );
  });
};

function OwnerVerification() {
  const navigate = useNavigate();
  const token = localStorage.getItem("citymart_token");

  const [profile, setProfile] = useState(initialProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [otpLoading, setOtpLoading] = useState("");

  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");

  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  const [emailOtpMessage, setEmailOtpMessage] = useState("");
  const [phoneOtpMessage, setPhoneOtpMessage] = useState("");

  const [emailOtpMessageType, setEmailOtpMessageType] = useState("");
  const [phoneOtpMessageType, setPhoneOtpMessageType] = useState("");

  // Cropped profile picture state.
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [identityDocument, setIdentityDocument] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const isApproved = profile.verificationStatus === "APPROVED";
  const isPending = profile.verificationStatus === "PENDING";
  const isRejected = profile.verificationStatus === "REJECTED";

  const isEditable = !isApproved && !isPending;

  // Clean up temporary crop image URL.
  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  // Clean up cropped image preview URL.
  useEffect(() => {
    return () => {
      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);

  // Load shop owner profile.
  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `${API_URL}/shop-owner/profile`,
          { headers }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load owner profile."
          );
        }

        if (active) {
          setProfile({
            ...initialProfile,
            ...data
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [navigate, token]);

  // Handle profile field changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Select profile picture and open cropper.
  const handleProfileImageSelect = (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again.
    event.target.value = "";

    if (!file) return;

    if (
      !file.type.startsWith("image/") ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose an image smaller than 5 MB.");
      return;
    }

    setError("");
    setMessage("");

    const imageUrl = URL.createObjectURL(file);

    setSelectedImage(imageUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  // Save crop coordinates.
  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // Save cropped profile picture locally before uploading.
  const saveCroppedImage = async () => {
    try {
      if (!selectedImage || !croppedAreaPixels) {
        setError("Please select and crop an image.");
        return;
      }

      const croppedBlob = await getCroppedImg(
        selectedImage,
        croppedAreaPixels
      );

      const croppedFile = new File(
        [croppedBlob],
        "citymart-profile.jpg",
        { type: "image/jpeg" }
      );

      const previewUrl = URL.createObjectURL(croppedBlob);

      setProfileImage(croppedFile);
      setProfileImagePreview(previewUrl);

      setSelectedImage(null);
      setCroppedAreaPixels(null);

      setMessage("Profile picture cropped successfully.");
      setError("");
    } catch {
      setError(
        "Unable to crop this image. Please try another image."
      );
    }
  };

  // Cancel crop operation.
  const cancelCrop = () => {
    setSelectedImage(null);
    setCroppedAreaPixels(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  // Upload the cropped profile picture.
  const handleProfileImage = async () => {
    if (!profileImage) {
      return null;
    }

    const body = new FormData();
    body.append("file", profileImage);

    const response = await fetch(
      `${API_URL}/shop-owner/profile/image`,
      {
        method: "POST",
        headers,
        body
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Profile picture upload failed."
      );
    }

    setProfile((previous) => ({
      ...previous,
      ...data
    }));

    setProfileImage(null);
    setProfileImagePreview("");

    return data;
  };

  // Request email or phone OTP.
  const requestOtp = async (type) => {
    setError("");
    setMessage("");

    if (type === "email") {
      setEmailOtpMessage("");
      setEmailOtpMessageType("");
    } else {
      setPhoneOtpMessage("");
      setPhoneOtpMessageType("");
    }

    setOtpLoading(type);

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/${type}/send-otp`,
        {
          method: "POST",
          headers
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to send ${type} OTP.`
        );
      }

      if (type === "email") {
        setEmailOtpSent(true);
        setEmailOtpMessage(
          data.message || "Email OTP sent successfully."
        );
        setEmailOtpMessageType("success");
      } else {
        setPhoneOtpSent(true);
        setPhoneOtpMessage(
          data.message || "Phone OTP sent successfully."
        );
        setPhoneOtpMessageType("success");
      }
    } catch (err) {
      if (type === "email") {
        setEmailOtpMessage(err.message);
        setEmailOtpMessageType("error");
      } else {
        setPhoneOtpMessage(err.message);
        setPhoneOtpMessageType("error");
      }
    } finally {
      setOtpLoading("");
    }
  };

  // Verify email or phone OTP.
  const verifyOtp = async (type) => {
    const otp = type === "email" ? emailOtp : phoneOtp;

    if (!otp.trim()) {
      const otpError = "Please enter the OTP.";

      if (type === "email") {
        setEmailOtpMessage(otpError);
        setEmailOtpMessageType("error");
      } else {
        setPhoneOtpMessage(otpError);
        setPhoneOtpMessageType("error");
      }

      return;
    }

    setError("");
    setMessage("");

    if (type === "email") {
      setEmailOtpMessage("");
    } else {
      setPhoneOtpMessage("");
    }

    setOtpLoading(type);

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/${type}/verify-otp`,
        {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            otp: otp.trim()
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "OTP verification failed."
        );
      }

      setProfile((previous) => ({
        ...previous,
        emailVerified:
          type === "email" ? true : previous.emailVerified,
        phoneVerified:
          type === "phone" ? true : previous.phoneVerified
      }));

      if (type === "email") {
        setEmailOtp("");
        setEmailOtpMessage(
          data.message || "Email verified successfully."
        );
        setEmailOtpMessageType("success");
      } else {
        setPhoneOtp("");
        setPhoneOtpMessage(
          data.message || "Phone verified successfully."
        );
        setPhoneOtpMessageType("success");
      }
    } catch (err) {
      if (type === "email") {
        setEmailOtpMessage(err.message);
        setEmailOtpMessageType("error");
      } else {
        setPhoneOtpMessage(err.message);
        setPhoneOtpMessageType("error");
      }
    } finally {
      setOtpLoading("");
    }
  };

  // Save profile details.
  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile`,
        {
          method: "PUT",
          headers: {
            ...headers,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            address: profile.address,
            city: profile.city,
            state: profile.state,
            postalCode: profile.postalCode,
            country: profile.country,
            idType: profile.idType
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save profile."
        );
      }

      setProfile((previous) => ({
        ...previous,
        ...data
      }));

      if (profileImage) {
        await handleProfileImage();
      }

      setMessage("Profile details saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Upload identity document.
  const handleIdentityDocumentUpload = async () => {
    if (!identityDocument) {
      setError("Please select your identity document.");
      return false;
    }

    if (!profile.idType) {
      setError("Please select your identity document type.");
      return false;
    }

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const documentBody = new FormData();

      documentBody.append("document", identityDocument);
      documentBody.append("idType", profile.idType);

      const response = await fetch(
        `${API_URL}/shop-owner/profile/identity-document`,
        {
          method: "POST",
          headers,
          body: documentBody
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Identity document upload failed."
        );
      }

      setProfile((previous) => ({
        ...previous,
        ...data,
        identityDocumentUploaded: true
      }));

      setIdentityDocument(null);
      setMessage("Identity document uploaded successfully.");

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Submit profile for admin approval.
  const handleSubmitForApproval = async () => {
    setError("");
    setMessage("");

    if (!profile.emailVerified || !profile.phoneVerified) {
      setError(
        "Please verify both your email and phone number."
      );
      return;
    }

    if (
      !profile.address?.trim() ||
      !profile.city?.trim() ||
      !profile.state?.trim() ||
      !profile.postalCode?.trim() ||
      !profile.country?.trim() ||
      !profile.idType
    ) {
      setError("Please complete all required profile details.");
      return;
    }

    setSubmitting(true);

    try {
      // Step 1: Save profile details.
      const saveResponse = await fetch(
        `${API_URL}/shop-owner/profile`,
        {
          method: "PUT",
          headers: {
            ...headers,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            address: profile.address,
            city: profile.city,
            state: profile.state,
            postalCode: profile.postalCode,
            country: profile.country,
            idType: profile.idType
          })
        }
      );

      const savedData = await saveResponse.json().catch(() => ({}));

      if (!saveResponse.ok) {
        throw new Error(
          savedData.message || "Unable to save profile details."
        );
      }

      setProfile((previous) => ({
        ...previous,
        ...savedData
      }));

      // Step 2: Upload selected cropped profile picture.
      if (profileImage) {
        await handleProfileImage();
      }

      // Step 3: Upload identity document if new or missing.
      if (!profile.identityDocumentUploaded || identityDocument) {
        if (!identityDocument) {
          throw new Error(
            "Please upload your identity document."
          );
        }

        const documentBody = new FormData();

        documentBody.append("document", identityDocument);
        documentBody.append("idType", profile.idType);

        const uploadResponse = await fetch(
          `${API_URL}/shop-owner/profile/identity-document`,
          {
            method: "POST",
            headers,
            body: documentBody
          }
        );

        const uploadData = await uploadResponse.json().catch(() => ({}));

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || "Identity document upload failed."
          );
        }

        setProfile((previous) => ({
          ...previous,
          ...uploadData,
          identityDocumentUploaded: true
        }));

        setIdentityDocument(null);
      }

      // Step 4: Submit for admin review.
      const response = await fetch(
        `${API_URL}/shop-owner/profile/submit-for-approval`,
        {
          method: "POST",
          headers
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit profile for approval."
        );
      }

      setProfile((previous) => ({
        ...previous,
        ...data,
        verificationStatus: "PENDING",
        rejectionReason: ""
      }));

      setIdentityDocument(null);

      setMessage(
        "Your profile has been submitted for admin approval."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="owner-verification-loading">
        <LoaderCircle
          className="verification-spinner"
          size={32}
        />
        <p>Loading your verification profile...</p>
      </div>
    );
  }

  const statusLabel = {
    INCOMPLETE: "Incomplete",
    PENDING: "Under Review",
    APPROVED: "Approved",
    REJECTED: "Rejected"
  }[profile.verificationStatus] || "Incomplete";

  return (
    <div className="owner-verification-page">
      <div className="owner-verification-container">

        <Link
          to="/shop-owner/dashboard"
          className="verification-back-link"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="verification-heading">
          <div>
            <span>SHOP OWNER ACCOUNT</span>
            <h1>Profile Verification</h1>
            <p>
              Verify your contact details and submit your profile
              for City Mart approval.
            </p>
          </div>

          <div className="verification-heading-icon">
            <ShieldCheck size={30} />
          </div>
        </div>

        {/* Verification status */}
        <div
          className={`verification-status-card status-${profile.verificationStatus.toLowerCase()}`}
        >
          <div className="verification-status-icon">
            {isApproved ? (
              <CheckCircle size={25} />
            ) : isPending ? (
              <Clock size={25} />
            ) : (
              <AlertCircle size={25} />
            )}
          </div>

          <div>
            <strong>Profile Status: {statusLabel}</strong>

            <p>
              {isApproved
                ? "Your shop owner profile has been approved."
                : isPending
                ? "Your profile is waiting for admin review."
                : isRejected
                ? profile.rejectionReason ||
                  "Please correct your profile and resubmit."
                : "Complete the steps below to get your profile approved."}
            </p>
          </div>
        </div>

        {/* General messages */}
        {error && (
          <div className="verification-alert verification-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="verification-alert verification-success">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        <form onSubmit={handleSaveProfile}>

          {/* Account Information */}
          <section className="verification-section">
            <div className="verification-section-heading">
              <UserRound size={21} />

              <div>
                <h2>Account Information</h2>
                <p>These details come from your registration.</p>
              </div>
            </div>

            <div className="verification-profile-header">
              <div className="verification-avatar">
                {profileImagePreview || profile.profileImageUrl ? (
                  <img
                    src={
                      profileImagePreview ||
                      profile.profileImageUrl
                    }
                    alt="Profile"
                  />
                ) : (
                  <UserRound size={38} />
                )}
              </div>

              <div className="verification-avatar-actions">
                <strong>Profile Picture</strong>
                <p>Upload a clear picture of yourself.</p>

                {isEditable && (
                  <label className="verification-upload-button">
                    <Camera size={16} />
                    Choose Picture

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfileImageSelect}
                    />
                  </label>
                )}

                {profileImage && (
                  <small>
                    {profileImage.name} selected — cropped and ready to upload
                  </small>
                )}
              </div>
            </div>

            <div className="verification-fields-grid">
              <div className="verification-field">
                <label>Full Name</label>
                <input value={profile.name} disabled />
              </div>

              <div className="verification-field">
                <label>Email Address</label>
                <input value={profile.email} disabled />
              </div>

              <div className="verification-field">
                <label>Phone Number</label>
                <input value={profile.phoneNumber} disabled />
              </div>
            </div>
          </section>

          {/* Email Verification */}
          <section className="verification-section">
            <div className="verification-section-heading">
              <Mail size={21} />

              <div>
                <h2>Email Verification</h2>
                <p>Verify your registered email address.</p>
              </div>
            </div>

            <div className="verification-contact-row">
              <div className="verification-contact-value">
                <Mail size={18} />
                {profile.email || "Email not available"}
              </div>

              {profile.emailVerified ? (
                <span className="verification-verified">
                  <CheckCircle size={16} />
                  Verified
                </span>
              ) : (
                <button
                  type="button"
                  className="verification-secondary-button"
                  onClick={() => requestOtp("email")}
                  disabled={
                    !!otpLoading ||
                    !profile.email ||
                    !isEditable
                  }
                >
                  <Send size={16} />
                  {otpLoading === "email" ? "Sending..." : "Send OTP"}
                </button>
              )}
            </div>

            {!profile.emailVerified && emailOtpSent && (
              <div className="verification-otp-row">
                <input
                  value={emailOtp}
                  onChange={(event) =>
                    setEmailOtp(event.target.value)
                  }
                  placeholder="Enter email OTP"
                  inputMode="numeric"
                  maxLength={6}
                  disabled={!isEditable}
                />

                <button
                  type="button"
                  onClick={() => verifyOtp("email")}
                  disabled={!!otpLoading || !isEditable}
                >
                  {otpLoading === "email"
                    ? "Verifying..."
                    : "Verify Email"}
                </button>
              </div>
            )}

            {emailOtpMessage && (
              <div
                className={`verification-otp-message ${
                  emailOtpMessageType === "error"
                    ? "verification-otp-error"
                    : "verification-otp-success"
                }`}
              >
                {emailOtpMessageType === "error" ? (
                  <AlertCircle size={16} />
                ) : (
                  <CheckCircle size={16} />
                )}
                {emailOtpMessage}
              </div>
            )}
          </section>

          {/* Phone Verification */}
          <section className="verification-section">
            <div className="verification-section-heading">
              <Phone size={21} />

              <div>
                <h2>Phone Verification</h2>
                <p>Verify your registered mobile number.</p>
              </div>
            </div>

            <div className="verification-contact-row">
              <div className="verification-contact-value">
                <Phone size={18} />
                {profile.phoneNumber || "Phone number not available"}
              </div>

              {profile.phoneVerified ? (
                <span className="verification-verified">
                  <CheckCircle size={16} />
                  Verified
                </span>
              ) : (
                <button
                  type="button"
                  className="verification-secondary-button"
                  onClick={() => requestOtp("phone")}
                  disabled={
                    !!otpLoading ||
                    !profile.phoneNumber ||
                    !isEditable
                  }
                >
                  <Send size={16} />
                  {otpLoading === "phone" ? "Sending..." : "Send OTP"}
                </button>
              )}
            </div>

            {!profile.phoneVerified && phoneOtpSent && (
              <div className="verification-otp-row">
                <input
                  value={phoneOtp}
                  onChange={(event) =>
                    setPhoneOtp(event.target.value)
                  }
                  placeholder="Enter phone OTP"
                  inputMode="numeric"
                  maxLength={6}
                  disabled={!isEditable}
                />

                <button
                  type="button"
                  onClick={() => verifyOtp("phone")}
                  disabled={!!otpLoading || !isEditable}
                >
                  {otpLoading === "phone"
                    ? "Verifying..."
                    : "Verify Phone"}
                </button>
              </div>
            )}

            {phoneOtpMessage && (
              <div
                className={`verification-otp-message ${
                  phoneOtpMessageType === "error"
                    ? "verification-otp-error"
                    : "verification-otp-success"
                }`}
              >
                {phoneOtpMessageType === "error" ? (
                  <AlertCircle size={16} />
                ) : (
                  <CheckCircle size={16} />
                )}
                {phoneOtpMessage}
              </div>
            )}
          </section>

          {/* Address */}
          <section className="verification-section">
            <div className="verification-section-heading">
              <MapPin size={21} />

              <div>
                <h2>Personal Address</h2>
                <p>Provide your current residential address.</p>
              </div>
            </div>

            <div className="verification-fields-grid">
              <div className="verification-field verification-full-width">
                <label>Full Address *</label>

                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder="House number, street, area"
                  rows={3}
                  required
                  disabled={!isEditable}
                />
              </div>

              <div className="verification-field">
                <label>City *</label>

                <input
                  name="city"
                  value={profile.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  required
                  disabled={!isEditable}
                />
              </div>

              <div className="verification-field">
                <label>State *</label>

                <input
                  name="state"
                  value={profile.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  required
                  disabled={!isEditable}
                />
              </div>

              <div className="verification-field">
                <label>PIN Code *</label>

                <input
                  name="postalCode"
                  value={profile.postalCode}
                  onChange={handleChange}
                  placeholder="Enter PIN code"
                  required
                  disabled={!isEditable}
                />
              </div>

              <div className="verification-field">
                <label>Country *</label>

                <input
                  name="country"
                  value={profile.country}
                  onChange={handleChange}
                  required
                  disabled={!isEditable}
                />
              </div>
            </div>
          </section>

          {/* Identity Verification */}
          <section className="verification-section">
            <div className="verification-section-heading">
              <FileText size={21} />

              <div>
                <h2>Identity Verification</h2>
                <p>Choose an identity document for admin review.</p>
              </div>
            </div>

            <div className="verification-field">
              <label>Identity Document Type *</label>

              <select
                name="idType"
                value={profile.idType}
                onChange={handleChange}
                required
                disabled={!isEditable}
              >
                <option value="">Select document type</option>
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="PAN">PAN Card</option>
                <option value="VOTER_ID">Voter ID</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVING_LICENSE">
                  Driving Licence
                </option>
              </select>
            </div>

            <div className="verification-document-upload">
              <FileText size={25} />

              <strong>Upload Identity Document</strong>

              <p>
                Choose a clear image or PDF of your document.
                Maximum size: 10 MB.
              </p>

              {isEditable && (
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(event) =>
                    setIdentityDocument(
                      event.target.files?.[0] || null
                    )
                  }
                />
              )}

              {identityDocument && (
                <small>{identityDocument.name} selected</small>
              )}

              {profile.identityDocumentUploaded && !identityDocument && (
                <small className="verification-verified">
                  <CheckCircle size={15} />
                  Document uploaded successfully
                </small>
              )}

              {isEditable && (
                <button
                  type="button"
                  className="verification-secondary-button"
                  onClick={handleIdentityDocumentUpload}
                  disabled={submitting || !identityDocument}
                >
                  {submitting ? "Uploading..." : "Upload Document"}
                </button>
              )}
            </div>
          </section>

          {/* Actions */}
          {isEditable && (
            <div className="verification-bottom-actions">
              <button
                type="submit"
                className="verification-save-button"
                disabled={saving || submitting}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Profile"}
              </button>

              <button
                type="button"
                className="verification-submit-button"
                onClick={handleSubmitForApproval}
                disabled={saving || submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      className="verification-spinner"
                      size={18}
                    />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    Submit for Admin Approval
                  </>
                )}
              </button>
            </div>
          )}

          {isPending && (
            <div className="verification-pending-note">
              <Clock size={20} />
              Your profile is currently under admin review.
              Editing and resubmission are unavailable until
              the review is complete.
            </div>
          )}

          {isApproved && (
            <div className="verification-approved-note">
              <CheckCircle size={20} />
              Your profile is approved. You can continue to your
              shop-owner dashboard.
            </div>
          )}

        </form>

        {/* Profile picture crop modal */}
        {selectedImage && (
          <div className="crop-modal-overlay">
            <div className="crop-modal">

              <div className="crop-modal-header">
                <div>
                  <h2>Crop Profile Picture</h2>
                  <p>Adjust your photo before saving.</p>
                </div>

                <button
                  type="button"
                  className="crop-close-btn"
                  onClick={cancelCrop}
                  aria-label="Close crop window"
                >
                  ×
                </button>
              </div>

              <div className="crop-container">
                <Cropper
                  image={selectedImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              <div className="crop-zoom-control">
                <label htmlFor="verification-crop-zoom">
                  Zoom
                </label>

                <input
                  id="verification-crop-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(event) =>
                    setZoom(Number(event.target.value))
                  }
                />
              </div>

              <div className="crop-modal-actions">
                <button
                  type="button"
                  className="crop-cancel-btn"
                  onClick={cancelCrop}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="crop-save-btn"
                  onClick={saveCroppedImage}
                >
                  Save Photo
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default OwnerVerification;
