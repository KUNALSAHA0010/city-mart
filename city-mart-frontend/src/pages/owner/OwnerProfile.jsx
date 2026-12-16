
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Copy,
  Check,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Camera,
  ArrowLeft,
  Save,
  CalendarDays,
  BriefcaseBusiness
} from "lucide-react";
import Cropper from "react-easy-crop";
import "./OwnerProfile.css";

const API_URL = "http://localhost:8080/api";

const emptyProfile = {
  publicId: "",
  name: "",
  email: "",
  phoneNumber: "",
  profileImageUrl: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  createdAt: ""
};

// Read cropped image and return JPEG blob
const createCroppedImage = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        reject(new Error("Unable to process image."));
        return;
      }

      ctx.drawImage(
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

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not crop the image."));
            return;
          }

          resolve(blob);
        },
        "image/jpeg",
        0.92
      );
    };

    image.onerror = () => reject(new Error("Unable to load image."));
    image.src = imageSrc;
  });
};

function OwnerProfile() {
  const fileInputRef = useRef(null);

  const token = sessionStorage.getItem("citymart_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copiedId, setCopiedId] = useState(false);

  // Image crop states
  const [cropOpen, setCropOpen] = useState(false);
  const [cropImage, setCropImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // LOAD OWNER PROFILE
  const fetchProfile = async () => {
    if (!token) {
      setError("Please log in to access your profile.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/shop-owner/profile`, {
        method: "GET",
        credentials: "include",
        headers: authHeaders
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Your session has expired. Please log in again."
          );
        }

        throw new Error("Unable to load your shop owner profile.");
      }

      const data = await response.json();

      const loadedProfile = {
        ...emptyProfile,
        ...data,
        publicId: data.publicId || ""
      };

      setProfile(loadedProfile);
      setOriginalProfile(loadedProfile);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // COPY OWNER PUBLIC ID
  const handleCopyPublicId = async () => {
    if (!profile.publicId) return;

    try {
      await navigator.clipboard.writeText(profile.publicId);
      setCopiedId(true);

      setTimeout(() => {
        setCopiedId(false);
      }, 2000);
    } catch {
      setError("Unable to copy owner ID.");
    }
  };

  // UPDATE ADDRESS FIELDS
  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // SAVE ADDRESS
  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/shop-owner/profile`, {
        method: "PUT",
        credentials: "include",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          address: profile.address,
          city: profile.city,
          state: profile.state,
          postalCode: profile.postalCode,
          country: profile.country
        })
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save your profile.");
      }

      const data = await response.json();

      const updatedProfile = {
        ...profile,
        ...data,
        publicId: data.publicId || profile.publicId
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  // CANCEL ADDRESS EDITING
  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setError("");
    setSuccess("");
  };

  // SELECT IMAGE AND OPEN CROP EDITOR
  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setCropImage(reader.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setCropOpen(true);
      setError("");
      setSuccess("");
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // CROP COORDINATES CALLBACK
  const handleCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // UPLOAD CROPPED IMAGE
  const handleSaveCroppedImage = async () => {
    if (!cropImage || !croppedAreaPixels) {
      setError("Please select and crop an image first.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const croppedBlob = await createCroppedImage(
        cropImage,
        croppedAreaPixels
      );

      if (croppedBlob.size > 5 * 1024 * 1024) {
        throw new Error("The cropped image exceeds the 5 MB limit.");
      }

      const formData = new FormData();

      formData.append("file", croppedBlob, "owner-profile.jpg");

      const response = await fetch(
        `${API_URL}/shop-owner/profile/image`,
        {
          method: "POST",
          credentials: "include",
          headers: authHeaders,
          body: formData
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Profile image upload failed.");
      }

      const data = await response.json();

      const updatedProfile = {
        ...profile,
        ...data,
        publicId: data.publicId || profile.publicId
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      setCropOpen(false);
      setCropImage(null);
      setCroppedAreaPixels(null);

      setSuccess("Profile photo updated successfully.");
    } catch (err) {
      setError(err.message || "Could not upload your profile photo.");
    } finally {
      setUploading(false);
    }
  };

  // CLOSE CROP EDITOR
  const closeCropEditor = () => {
    if (uploading) return;

    setCropOpen(false);
    setCropImage(null);
    setCroppedAreaPixels(null);
  };

  const initials = profile.name
    ? profile.name.trim().charAt(0).toUpperCase()
    : "O";

  const registrationDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      })
    : "Not available";

  return (
    <div className="owner-profile-page">
      <div className="owner-profile-container">

        {/* BACK LINK */}
        <Link
          to="/shop-owner/dashboard"
          className="profile-back-link"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* PAGE HEADER */}
        <div className="profile-page-heading">
          <div>
            <p className="profile-eyebrow">CITY MART ACCOUNT</p>
            <h1>My Profile</h1>
            <p>
              Manage your personal information and account details.
            </p>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="profile-message error">
            {error}
            <button type="button" onClick={fetchProfile}>
              Retry
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="profile-message success">
            {success}
          </div>
        )}

        {loading ? (
          <div className="profile-loading">
            Loading your profile...
          </div>
        ) : (
          <>

            {/* PROFILE HEADER */}
            <section className="profile-hero-card">

              <div className="profile-picture-preview">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt="Owner profile"
                  />
                ) : (
                  initials
                )}

                <button
                  type="button"
                  className="profile-camera-button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change profile picture"
                >
                  <Camera size={17} />
                </button>
              </div>

              <div className="profile-hero-info">

                <span className="profile-account-label">
                  SHOP OWNER ACCOUNT
                </span>

                <h2>{profile.name || "Shop Owner"}</h2>
                <p>{profile.email}</p>

                <button
                  type="button"
                  className="upload-profile-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={16} />
                  Change Profile Picture
                </button>

                <p className="profile-image-hint">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  hidden
                />

              </div>
            </section>

            {/* PERSONAL INFORMATION */}
            <section className="profile-form-section">

              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Your registered account details.</p>
                </div>
              </div>

              <div className="profile-form-grid">

                <div className="profile-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={profile.name || ""}
                    readOnly
                  />
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={17} />
                    <input
                      type="email"
                      value={profile.email || ""}
                      readOnly
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Phone Number</label>
                  <div className="input-with-icon">
                    <Phone size={17} />
                    <input
                      type="text"
                      value={profile.phoneNumber || ""}
                      readOnly
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Registration Date</label>
                  <div className="input-with-icon">
                    <CalendarDays size={17} />
                    <input
                      type="text"
                      value={registrationDate}
                      readOnly
                    />
                  </div>
                </div>

              </div>

              {/* SHOP OWNER PUBLIC ID - SAME AS CUSTOMER PROFILE */}
              <div className="customer-public-id-section">

                <label>Owner ID</label>

                <div className="customer-public-id-box">

                  <div className="customer-public-id-value">
                    <UserRound size={19} />

                    <strong>
                      {profile.publicId || "ID not available"}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPublicId}
                    disabled={!profile.publicId}
                    title="Copy owner ID"
                    className="customer-copy-id-button"
                  >
                    {copiedId ? (
                      <>
                        <Check size={17} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={17} />
                        Copy ID
                      </>
                    )}
                  </button>

                </div>

                <small>
                  Your unique City Mart shop owner identification number.
                </small>

              </div>

            </section>

            {/* RESIDENTIAL ADDRESS */}
            <section className="profile-form-section">

              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <MapPin size={20} />
                </div>

                <div>
                  <h2>Residential Address</h2>
                  <p>Keep your address details up to date.</p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    className="customer-edit-button"
                    onClick={() => {
                      setEditing(true);
                      setError("");
                      setSuccess("");
                    }}
                  >
                    Edit Address
                  </button>
                )}
              </div>

              <form onSubmit={handleSave}>

                <div className="profile-form-grid">

                  <div className="profile-field full-width">
                    <label>Full Address</label>
                    <textarea
                      name="address"
                      placeholder="Enter your full address"
                      value={profile.address || ""}
                      onChange={handleChange}
                      readOnly={!editing}
                    />
                  </div>

                  <div className="profile-field">
                    <label>Country</label>
                    <input
                      type="text"
                      name="country"
                      value={profile.country || ""}
                      onChange={handleChange}
                      readOnly={!editing}
                    />
                  </div>

                  <div className="profile-field">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={profile.state || ""}
                      onChange={handleChange}
                      readOnly={!editing}
                    />
                  </div>

                  <div className="profile-field">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={profile.city || ""}
                      onChange={handleChange}
                      readOnly={!editing}
                    />
                  </div>

                  <div className="profile-field">
                    <label>Postal Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={profile.postalCode || ""}
                      onChange={handleChange}
                      readOnly={!editing}
                    />
                  </div>

                </div>

                {editing && (
                  <div className="profile-submit-area">

                    <button
                      type="button"
                      className="customer-cancel-button"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="submit-profile-btn"
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                  </div>
                )}

              </form>
            </section>

            <p className="customer-profile-footer">
              Your personal information is used to manage your City Mart shop owner account.
            </p>

          </>
        )}

        {/* IMAGE CROP MODAL */}
        {cropOpen && (
          <div className="customer-crop-overlay">

            <div
              className="customer-crop-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="owner-crop-title"
            >

              <div className="customer-crop-header">
                <div>
                  <h2 id="owner-crop-title">
                    Adjust Profile Photo
                  </h2>
                  <p>
                    Move and zoom to select your profile picture.
                  </p>
                </div>

                <button
                  type="button"
                  className="customer-crop-close"
                  onClick={closeCropEditor}
                  disabled={uploading}
                  aria-label="Close crop editor"
                >
                  ×
                </button>
              </div>

              <div className="customer-crop-area">
                <Cropper
                  image={cropImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                  restrictPosition={true}
                />
              </div>

              <div className="customer-zoom-control">
                <label htmlFor="owner-photo-zoom">
                  Zoom: {zoom.toFixed(1)}x
                </label>

                <input
                  id="owner-photo-zoom"
                  type="range"
                  min="1"
                  max="3"
                  step="0.1"
                  value={zoom}
                  onChange={(event) =>
                    setZoom(Number(event.target.value))
                  }
                />
              </div>

              <div className="customer-crop-actions">

                <button
                  type="button"
                  className="customer-crop-cancel"
                  onClick={closeCropEditor}
                  disabled={uploading}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="customer-crop-save"
                  onClick={handleSaveCroppedImage}
                  disabled={uploading || !croppedAreaPixels}
                >
                  {uploading ? "Uploading..." : "Save Profile Photo"}
                </button>

              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default OwnerProfile;
