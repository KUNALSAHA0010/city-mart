
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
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
import { Link } from "react-router-dom";
import "./OwnerProfile.css";

const API_URL = "http://localhost:8080/api";

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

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
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Image crop failed")),
      "image/jpeg",
      0.92
    );
  });
};

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed.");
  }

  return data;
}

function OwnerProfile() {
  const token = localStorage.getItem("citymart_token");
  const fileRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const [profile, setProfile] = useState({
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
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [croppedFile, setCroppedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  useEffect(() => {
    if (!token) {
      showMessage("Please log in to access your profile.", "error");
      setLoading(false);
      return;
    }

    let active = true;

    fetch(`${API_URL}/shop-owner/profile`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(readResponse)
      .then((data) => {
        if (!active) return;

        setProfile({
          name: data.name || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
          profileImageUrl: data.profileImageUrl || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          postalCode: data.postalCode || "",
          country: data.country || "India",
          createdAt: data.createdAt || ""
        });
      })
      .catch((error) => {
        if (active) showMessage(error.message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (selectedImage) URL.revokeObjectURL(selectedImage);
    };
  }, [previewUrl, selectedImage]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      showMessage(
        "Choose a JPG, PNG or WebP image smaller than 5 MB.",
        "error"
      );
      return;
    }

    setSelectedImage(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const onCropComplete = useCallback((_, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const saveCrop = async () => {
    try {
      if (!selectedImage || !croppedAreaPixels) {
        showMessage("Please adjust the crop first.", "error");
        return;
      }

      const blob = await getCroppedImg(selectedImage, croppedAreaPixels);

      const file = new File([blob], "citymart-profile.jpg", {
        type: "image/jpeg"
      });

      setCroppedFile(file);
      setPreviewUrl(URL.createObjectURL(blob));
      setSelectedImage(null);

      showMessage("Profile photo is ready to upload.", "success");
    } catch {
      showMessage("Unable to crop this image.", "error");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !profile.address.trim() ||
      !profile.city.trim() ||
      !profile.state.trim() ||
      !profile.postalCode.trim() ||
      !profile.country.trim()
    ) {
      showMessage("Please complete all address fields.", "error");
      return;
    }

    if (!token) {
      showMessage("Please log in again.", "error");
      return;
    }

    setSaving(true);

    try {
      if (croppedFile) {
        const imageData = new FormData();
        imageData.append("file", croppedFile);

        const imageResponse = await fetch(
          `${API_URL}/shop-owner/profile/image`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: imageData
          }
        );

        const imageResult = await readResponse(imageResponse);

        setProfile((previous) => ({
          ...previous,
          profileImageUrl:
            imageResult.profileImageUrl || previous.profileImageUrl
        }));

        setCroppedFile(null);
      }

      const response = await fetch(`${API_URL}/shop-owner/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          address: profile.address,
          city: profile.city,
          state: profile.state,
          postalCode: profile.postalCode,
          country: profile.country
        })
      });

      const updated = await readResponse(response);

      setProfile((previous) => ({
        ...previous,
        address: updated.address ?? previous.address,
        city: updated.city ?? previous.city,
        state: updated.state ?? previous.state,
        postalCode: updated.postalCode ?? previous.postalCode,
        country: updated.country ?? previous.country,
        profileImageUrl:
          updated.profileImageUrl || previous.profileImageUrl
      }));

      showMessage("Your profile has been saved successfully.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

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

        <Link to="/shop-owner/dashboard" className="profile-back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="profile-page-heading">
          <div>
            <p className="profile-eyebrow">CITY MART ACCOUNT</p>
            <h1>My Profile</h1>
            <p>Manage your personal information and account details.</p>
          </div>
        </div>

        {message && (
          <div className={`profile-message ${messageType}`}>
            {message}
          </div>
        )}

        {loading ? (
          <div className="profile-loading">
            Loading your profile...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>

            <section className="profile-hero-card">
              <div className="profile-picture-preview">
                {previewUrl || profile.profileImageUrl ? (
                  <img
                    src={previewUrl || profile.profileImageUrl}
                    alt="Owner profile"
                  />
                ) : (
                  <UserRound size={55} />
                )}

                <button
                  type="button"
                  className="profile-camera-button"
                  onClick={() => fileRef.current?.click()}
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
                  onClick={() => fileRef.current?.click()}
                >
                  <Camera size={16} />
                  Change Profile Picture
                </button>

                <p className="profile-image-hint">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={handleImageSelect}
                />
              </div>
            </section>

            <div className="profile-content-grid">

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
                    <input value={profile.name} readOnly />
                  </div>

                  <div className="profile-field">
                    <label>Account Type</label>
                    <div className="input-with-icon">
                      <BriefcaseBusiness size={17} />
                      <input value="Shop Owner" readOnly />
                    </div>
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <div className="input-with-icon">
                      <Mail size={17} />
                      <input value={profile.email} readOnly />
                    </div>
                  </div>

                  <div className="profile-field">
                    <label>Phone Number</label>
                    <div className="input-with-icon">
                      <Phone size={17} />
                      <input value={profile.phoneNumber} readOnly />
                    </div>
                  </div>

                  <div className="profile-field full-width">
                    <label>Registration Date</label>
                    <div className="input-with-icon">
                      <CalendarDays size={17} />
                      <input value={registrationDate} readOnly />
                    </div>
                  </div>

                </div>
              </section>

              <section className="profile-form-section">
                <div className="profile-section-heading">
                  <div className="profile-section-icon">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h2>Residential Address</h2>
                    <p>Update your current residential address.</p>
                  </div>
                </div>

                <div className="profile-form-grid">

                  <div className="profile-field full-width">
                    <label>Full Address *</label>
                    <textarea
                      name="address"
                      value={profile.address}
                      onChange={handleChange}
                      required
                      placeholder="House number, street, area, landmark"
                    />
                  </div>

                  <div className="profile-field">
                    <label>Country *</label>
                    <input
                      name="country"
                      value={profile.country}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>State *</label>
                    <input
                      name="state"
                      value={profile.state}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>City *</label>
                    <input
                      name="city"
                      value={profile.city}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>Postal Code *</label>
                    <input
                      name="postalCode"
                      value={profile.postalCode}
                      onChange={handleChange}
                      required
                      maxLength={12}
                    />
                  </div>

                </div>
              </section>

            </div>

            <div className="profile-submit-area">
              <button
                type="submit"
                className="submit-profile-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>

          </form>
        )}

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
                  onClick={() => setSelectedImage(null)}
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
                <label>Zoom</label>
                <input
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
                  onClick={() => setSelectedImage(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="crop-save-btn"
                  onClick={saveCrop}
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

export default OwnerProfile;
