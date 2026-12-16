
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Copy,
  Check,
  UserRound
} from "lucide-react";
import Cropper from "react-easy-crop";
import "./CustomerProfile.css";

const API_URL = "http://localhost:8080/api";

const emptyProfile = {
  userId: "",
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
};

// Read logged-in user from sessionStorage
const getStoredUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem("citymart_user") || "{}");
  } catch {
    return {};
  }
};

// Create cropped image as JPEG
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

function CustomerProfile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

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

  const token = sessionStorage.getItem("citymart_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // Load customer profile
  const fetchProfile = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/customer/profile`, {
        method: "GET",
        credentials: "include",
        headers: authHeaders,
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Your session has expired. Please log in again.");
        }

        throw new Error("Unable to load your customer profile.");
      }

      const data = await response.json();
      const storedUser = getStoredUser();

      const loadedProfile = {
        ...emptyProfile,
        ...data,
        publicId: data.publicId || storedUser.publicId || "",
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

  // Copy customer public ID
  const handleCopyPublicId = async () => {
    if (!profile.publicId) return;

    try {
      await navigator.clipboard.writeText(profile.publicId);
      setCopiedId(true);

      setTimeout(() => {
        setCopiedId(false);
      }, 2000);
    } catch {
      setError("Unable to copy customer ID.");
    }
  };

  // Update address fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save address
  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/customer/profile`, {
        method: "PUT",
        credentials: "include",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: profile.address,
          city: profile.city,
          state: profile.state,
          postalCode: profile.postalCode,
          country: profile.country,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save your profile.");
      }

      const data = await response.json();

      const updatedProfile = {
        ...profile,
        ...data,
        publicId: data.publicId || profile.publicId,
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

  // Cancel address editing
  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setError("");
    setSuccess("");
  };

  // Select image and open crop editor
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

  // Crop coordinates callback
  const handleCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  // Upload cropped image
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

      formData.append("file", croppedBlob, "customer-profile.jpg");

      const response = await fetch(
        `${API_URL}/customer/profile/image`,
        {
          method: "POST",
          credentials: "include",
          headers: authHeaders,
          body: formData,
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
        publicId: data.publicId || profile.publicId,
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

  // Close crop editor
  const closeCropEditor = () => {
    if (uploading) return;

    setCropOpen(false);
    setCropImage(null);
    setCroppedAreaPixels(null);
  };

  // Logout - invalidate this account's backend session
  const handleLogout = async () => {
    try {
      if (token) {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      // Clear only this tab's session.
      // Do not clear the shared browser-session cookie.
      sessionStorage.removeItem("citymart_token");
      sessionStorage.removeItem("citymart_user");

      window.dispatchEvent(new Event("citymart-auth-changed"));
      navigate("/login");
    }
  };

  const initials = profile.name
    ? profile.name.trim().charAt(0).toUpperCase()
    : "C";

  return (
    <div className="customer-profile-page">

      <div className="customer-profile-container">

        {/* Sidebar */}
        <aside className="customer-sidebar">

          <div className="customer-sidebar-heading">
            <div className="customer-sidebar-avatar">
              {profile.profileImageUrl ? (
                <img src={profile.profileImageUrl} alt="Customer" />
              ) : (
                initials
              )}
            </div>

            <div>
              <h3>{profile.name || "Customer"}</h3>
              <p>Customer Account</p>
            </div>
          </div>

          <nav className="customer-sidebar-nav">

            <Link
              to="/customer/profile"
              className="customer-nav-link active"
            >
              <span>👤</span> My Profile
            </Link>

            <Link to="/" className="customer-nav-link">
              <span>🏬</span> Explore Stores
            </Link>

            <button
              type="button"
              className="customer-nav-link logout-link"
              onClick={handleLogout}
            >
              <span>↪</span> Logout
            </button>

          </nav>

          <div className="customer-sidebar-bottom">
            <p>Discover local shops.</p>
            <strong>City Mart</strong>
            <small>Every Store, One Platform.</small>
          </div>

        </aside>

        {/* Main Content */}
        <main className="customer-profile-main">

          <div className="customer-profile-header">
            <div>
              <p className="customer-breadcrumb">
                Home / Customer / Profile
              </p>

              <h1>My Profile</h1>
              <p>Manage your personal information and address.</p>
            </div>

            <Link to="/" className="customer-explore-button">
              Explore Stores
            </Link>
          </div>

          {error && (
            <div className="customer-message error-message">
              {error}

              <button type="button" onClick={fetchProfile}>
                Retry
              </button>
            </div>
          )}

          {success && (
            <div className="customer-message success-message">
              {success}
            </div>
          )}

          {loading ? (
            <div className="customer-loading">
              <div className="customer-spinner"></div>
              <p>Loading your profile...</p>
            </div>
          ) : (
            <>

              {/* Profile Photo */}
              <section className="customer-profile-card">

                <div className="customer-card-heading">
                  <div>
                    <h2>Profile Photo</h2>
                    <p>Your photo helps identify your account.</p>
                  </div>
                </div>

                <div className="customer-photo-section">

                  <div className="customer-large-avatar">
                    {profile.profileImageUrl ? (
                      <img src={profile.profileImageUrl} alt="Profile" />
                    ) : (
                      initials
                    )}
                  </div>

                  <div className="customer-photo-actions">
                    <h3>{profile.name || "Customer"}</h3>
                    <p>JPG, PNG or WEBP. Maximum 5 MB.</p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      hidden
                    />

                    <button
                      type="button"
                      className="customer-upload-button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? "Uploading..." : "Change Photo"}
                    </button>
                  </div>

                </div>
              </section>

              {/* Personal Details */}
              <section className="customer-profile-card">

                <div className="customer-card-heading">
                  <div>
                    <h2>Personal Information</h2>
                    <p>Your account details are managed through registration.</p>
                  </div>
                </div>

                <div className="customer-form-grid">

                  <div className="customer-form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={profile.name || ""}
                      readOnly
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profile.email || ""}
                      readOnly
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Phone Number</label>
                    <input
                      type="text"
                      value={profile.phoneNumber || ""}
                      readOnly
                    />
                  </div>

                </div>

                {/* CUSTOMER PUBLIC ID */}
                <div className="customer-public-id-section">
                  <label>Customer ID</label>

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
                      title="Copy customer ID"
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
                    Your unique City Mart customer identification number.
                  </small>
                </div>

              </section>

              {/* Address */}
              <section className="customer-profile-card">

                <div className="customer-card-heading">
                  <div>
                    <h2>Address Information</h2>
                    <p>Keep your address details up to date.</p>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      className="customer-edit-button"
                      onClick={() => {
                        setEditing(true);
                        setSuccess("");
                      }}
                    >
                      Edit Address
                    </button>
                  )}
                </div>

                <form onSubmit={handleSave}>

                  <div className="customer-form-grid">

                    <div className="customer-form-group full-width">
                      <label>Street Address</label>
                      <input
                        type="text"
                        name="address"
                        placeholder="Enter your street address"
                        value={profile.address || ""}
                        onChange={handleChange}
                        readOnly={!editing}
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>City</label>
                      <input
                        type="text"
                        name="city"
                        placeholder="Enter city"
                        value={profile.city || ""}
                        onChange={handleChange}
                        readOnly={!editing}
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>State</label>
                      <input
                        type="text"
                        name="state"
                        placeholder="Enter state"
                        value={profile.state || ""}
                        onChange={handleChange}
                        readOnly={!editing}
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>Postal Code</label>
                      <input
                        type="text"
                        name="postalCode"
                        placeholder="Enter postal code"
                        value={profile.postalCode || ""}
                        onChange={handleChange}
                        readOnly={!editing}
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>Country</label>
                      <input
                        type="text"
                        name="country"
                        value={profile.country || ""}
                        onChange={handleChange}
                        readOnly={!editing}
                      />
                    </div>

                  </div>

                  {editing && (
                    <div className="customer-form-actions">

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
                        className="customer-save-button"
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>

                    </div>
                  )}

                </form>
              </section>

              <p className="customer-profile-footer">
                Your personal information is used to manage your City Mart account.
              </p>

            </>
          )}

        </main>
      </div>

      {/* Image Crop Modal */}
      {cropOpen && (
        <div className="customer-crop-overlay">

          <div
            className="customer-crop-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-crop-title"
          >

            <div className="customer-crop-header">
              <div>
                <h2 id="customer-crop-title">Adjust Profile Photo</h2>
                <p>Move and zoom to select your profile picture.</p>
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
              <label htmlFor="customer-photo-zoom">
                Zoom: {zoom.toFixed(1)}x
              </label>

              <input
                id="customer-photo-zoom"
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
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
  );
}

export default CustomerProfile;
