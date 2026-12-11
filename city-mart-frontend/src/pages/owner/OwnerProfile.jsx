
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Upload,
  CheckCircle,
  Clock,
  ArrowLeft,
  Camera
} from "lucide-react";

import { Link } from "react-router-dom";
import "./OwnerProfile.css";

const API_URL = "http://localhost:8080/api";

const countries = [
  "India",
  "Bangladesh",
  "Nepal",
  "Sri Lanka",
  "Pakistan",
  "Bhutan",
  "United Arab Emirates",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Singapore",
  "Malaysia",
  "Germany",
  "France",
  "Japan",
  "Other"
];

// Read a field using possible backend property names.
const getField = (objects, keys, fallback = "") => {
  for (const object of objects) {
    if (!object) continue;

    for (const key of keys) {
      const value = object[key];

      if (value !== undefined && value !== null && value !== "") {
        return value;
      }
    }
  }

  return fallback;
};

// Load image for cropping.
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);

    image.src = url;
  });

// Generate cropped image using canvas.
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

function OwnerProfile() {
  const profilePicRef = useRef(null);
  const idProofRef = useRef(null);

  const [profilePic, setProfilePic] = useState("");
  const [profilePicFile, setProfilePicFile] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [idProof, setIdProof] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    accountType: "SHOP_OWNER",
    address: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    idType: ""
  });

  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");

  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [profileLoading, setProfileLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const token = localStorage.getItem("citymart_token");

  // Load registered account information.
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!token) {
        setMessage("Please login to access your owner profile.");
        setMessageType("error");
        setProfileLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/shop-owner/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please login again."
              : "Unable to load your registered profile."
          );
        }

        const responseData = await response.json();

        const objects = [
          responseData,
          responseData.profile,
          responseData.user,
          responseData.data,
          responseData.data?.profile,
          responseData.data?.user
        ].filter(Boolean);

        const name = getField(objects, [
          "name",
          "fullName",
          "full_name",
          "userName",
          "username"
        ]);

        const email = getField(objects, [
          "email",
          "emailAddress",
          "email_address"
        ]);

        const phoneNumber = getField(objects, [
          "phoneNumber",
          "phone",
          "phone_number",
          "mobileNumber",
          "mobile",
          "mobile_number"
        ]);

        const role = getField(
          objects,
          ["role", "accountType", "account_type"],
          "SHOP_OWNER"
        );

        if (!active) return;

        setFormData((previous) => ({
          ...previous,
          name,
          email,
          phoneNumber,
          accountType: role,
          address: getField(objects, ["address"]),
          city: getField(objects, ["city"]),
          state: getField(objects, ["state"]),
          country: getField(objects, ["country"], "India"),
          pincode: getField(objects, [
            "pincode",
            "pinCode",
            "postalCode",
            "postal_code",
            "zipCode"
          ]),
          idType: getField(objects, ["idType", "id_type"])
        }));

        setEmailVerified(
          getField(objects, ["emailVerified", "email_verified"], false) === true
        );

        setPhoneVerified(
          getField(objects, ["phoneVerified", "phone_verified"], false) === true
        );

        if (!name || !email || !phoneNumber) {
          setMessage(
            "Some registered details are missing from the profile API response. Check the backend response field names."
          );
          setMessageType("error");
        }
      } catch (error) {
        if (!active) return;

        setMessage(error.message || "Could not load your registered details.");
        setMessageType("error");
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [token]);

  // Clean up profile picture preview URL.
  useEffect(() => {
    return () => {
      if (profilePic) {
        URL.revokeObjectURL(profilePic);
      }
    };
  }, [profilePic]);

  // Clean up temporary image URL used by cropper.
  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  // Select profile picture and open cropper.
  const handleProfilePic = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Reset input so the same file can be selected again.
    e.target.value = "";

    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      showMessage("Choose an image smaller than 5 MB.", "error");
      return;
    }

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

  // Save cropped profile picture.
  const saveCroppedImage = async () => {
    try {
      if (!selectedImage || !croppedAreaPixels) {
        showMessage("Please select and crop an image.", "error");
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

      setProfilePic(previewUrl);
      setProfilePicFile(croppedFile);

      setSelectedImage(null);
      setCroppedAreaPixels(null);

      showMessage("Profile picture cropped successfully.", "success");
    } catch (error) {
      showMessage(
        "Unable to crop this image. Please try another.",
        "error"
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

  // Government ID upload.
  const handleIdProof = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    e.target.value = "";

    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      showMessage(
        "Choose a PDF, JPG or PNG file smaller than 5 MB.",
        "error"
      );
      return;
    }

    setIdProof(file);
  };

  // Send email OTP.
  const sendEmailOtp = async () => {
    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/email/send-otp`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Could not send email OTP.");
      }

      setEmailOtpSent(true);
      showMessage("Email OTP sent successfully.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // Verify email OTP.
  const verifyEmailOtp = async () => {
    if (!emailOtp.trim()) {
      showMessage("Please enter your email OTP.", "error");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/email/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ otp: emailOtp })
        }
      );

      if (!response.ok) {
        throw new Error("Invalid email OTP.");
      }

      setEmailVerified(true);
      setEmailOtp("");
      showMessage("Email verified successfully.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // Send phone OTP.
  const sendPhoneOtp = async () => {
    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/phone/send-otp`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Could not send phone OTP.");
      }

      setPhoneOtpSent(true);
      showMessage("Phone OTP sent successfully.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // Verify phone OTP.
  const verifyPhoneOtp = async () => {
    if (!phoneOtp.trim()) {
      showMessage("Please enter your phone OTP.", "error");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/shop-owner/profile/phone/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ otp: phoneOtp })
        }
      );

      if (!response.ok) {
        throw new Error("Invalid phone OTP.");
      }

      setPhoneVerified(true);
      setPhoneOtp("");
      showMessage("Phone number verified successfully.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  // Profile completion calculation.
  const completedItems = [
    Boolean(profilePic),
    Boolean(formData.name),
    Boolean(formData.email),
    Boolean(formData.phoneNumber),
    Boolean(formData.address),
    Boolean(formData.city),
    Boolean(formData.state),
    Boolean(formData.country),
    Boolean(formData.pincode),
    Boolean(formData.idType),
    Boolean(idProof),
    emailVerified,
    phoneVerified
  ];

  const completion = Math.round(
    (completedItems.filter(Boolean).length / completedItems.length) * 100
  );

  // Submit owner profile.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phoneNumber) {
      showMessage(
        "Registered name, email and phone number must be loaded before submitting.",
        "error"
      );
      return;
    }

    if (!emailVerified || !phoneVerified) {
      showMessage(
        "Please verify your email and phone number first.",
        "error"
      );
      return;
    }

    if (!profilePicFile) {
      showMessage("Please upload and crop your profile picture.", "error");
      return;
    }

    if (!idProof || completion < 100) {
      showMessage(
        "Please complete all profile details and upload your ID proof.",
        "error"
      );
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      // Append the cropped image file.
      data.append("profilePicture", profilePicFile);

      data.append("idProof", idProof);

      const response = await fetch(`${API_URL}/shop-owner/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      if (!response.ok) {
        throw new Error("Unable to submit profile.");
      }

      showMessage(
        "Profile submitted for admin verification.",
        "success"
      );
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="owner-profile-page">
      <div className="owner-profile-container">

        <Link to="/shop-owner/dashboard" className="profile-back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Page heading */}
        <div className="profile-page-heading">
          <div>
            <p className="profile-eyebrow">CITY MART ACCOUNT</p>
            <h1>Owner Profile</h1>
            <p>Complete your profile to become a verified shop owner.</p>
          </div>

          <span className="profile-status-badge">
            <Clock size={15} />
            Verification Pending
          </span>
        </div>

        {/* Profile completion */}
        <div className="profile-completion-card">
          <div className="completion-top">
            <div>
              <h3>Profile Completion</h3>
              <p>Complete all required information.</p>
            </div>

            <strong>{completion}%</strong>
          </div>

          <div className="completion-progress">
            <div
              className="completion-progress-fill"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="completion-footnote">
            Complete all details and verification to submit your profile.
          </p>
        </div>

        {/* Messages */}
        {message && (
          <div className={`profile-message ${messageType}`}>
            {message}
          </div>
        )}

        {profileLoading && (
          <div className="profile-message info">
            Loading your registered information...
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Profile picture */}
          <section className="profile-form-section">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <Camera size={20} />
              </div>

              <div>
                <h2>Profile Picture</h2>
                <p>Upload your profile photo.</p>
              </div>
            </div>

            <div className="profile-picture-area">
              <div className="profile-picture-preview">
                {profilePic ? (
                  <img src={profilePic} alt="Owner profile" />
                ) : (
                  <UserRound size={42} />
                )}
              </div>

              <div className="profile-picture-actions">
                <button
                  type="button"
                  className="upload-profile-btn"
                  onClick={() => profilePicRef.current?.click()}
                >
                  <Camera size={17} />
                  {profilePic ? "Change Profile Picture" : "Add Profile Picture"}
                </button>

                <p>JPG or PNG, maximum 5 MB.</p>

                <input
                  ref={profilePicRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleProfilePic}
                />
              </div>
            </div>
          </section>

          {/* Registered information */}
          <section className="profile-form-section">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <UserRound size={20} />
              </div>

              <div>
                <h2>Registered Information</h2>
                <p>These details are taken from your registration.</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  value={formData.name}
                  readOnly
                  placeholder="Loading registered name..."
                />
              </div>

              <div className="profile-field">
                <label>Account Type</label>
                <input value="Shop Owner" readOnly />
              </div>

              <div className="profile-field">
                <label>Email Address</label>

                <div className="verification-input">
                  <div className="input-with-icon">
                    <Mail size={17} />

                    <input
                      value={formData.email}
                      readOnly
                      placeholder="Loading registered email..."
                    />
                  </div>

                  <span
                    className={
                      emailVerified ? "verified-label" : "unverified-label"
                    }
                  >
                    {emailVerified ? "Verified" : "Not verified"}
                  </span>
                </div>

                {!emailVerified && (
                  <>
                    <button
                      type="button"
                      className="send-otp-btn"
                      onClick={sendEmailOtp}
                      disabled={!formData.email}
                    >
                      Send Email OTP
                    </button>

                    {emailOtpSent && (
                      <div className="otp-entry">
                        <input
                          value={emailOtp}
                          onChange={(e) => setEmailOtp(e.target.value)}
                          placeholder="Enter email OTP"
                          maxLength="6"
                        />

                        <button type="button" onClick={verifyEmailOtp}>
                          Verify
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="profile-field">
                <label>Phone Number</label>

                <div className="verification-input">
                  <div className="input-with-icon">
                    <Phone size={17} />

                    <input
                      value={formData.phoneNumber}
                      readOnly
                      placeholder="Loading registered phone..."
                    />
                  </div>

                  <span
                    className={
                      phoneVerified ? "verified-label" : "unverified-label"
                    }
                  >
                    {phoneVerified ? "Verified" : "Not verified"}
                  </span>
                </div>

                {!phoneVerified && (
                  <>
                    <button
                      type="button"
                      className="send-otp-btn"
                      onClick={sendPhoneOtp}
                      disabled={!formData.phoneNumber}
                    >
                      Send Phone OTP
                    </button>

                    {phoneOtpSent && (
                      <div className="otp-entry">
                        <input
                          value={phoneOtp}
                          onChange={(e) => setPhoneOtp(e.target.value)}
                          placeholder="Enter phone OTP"
                          maxLength="6"
                        />

                        <button type="button" onClick={verifyPhoneOtp}>
                          Verify
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

            </div>
          </section>

          {/* Residential address */}
          <section className="profile-form-section">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <MapPin size={20} />
              </div>

              <div>
                <h2>Residential Address</h2>
                <p>Complete your current residential address.</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field full-width">
                <label>Full Address *</label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House number, street, area, landmark"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Country *</label>

                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Country</option>

                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label>State *</label>

                <input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  required
                />
              </div>

              <div className="profile-field">
                <label>City *</label>

                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  required
                />
              </div>

              <div className="profile-field">
                <label>PIN Code *</label>

                <input
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter PIN code"
                  maxLength="10"
                  required
                />
              </div>

            </div>
          </section>

          {/* Government ID */}
          <section className="profile-form-section">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <ShieldCheck size={20} />
              </div>

              <div>
                <h2>Government Identity Proof</h2>
                <p>Upload one government-issued ID document.</p>
              </div>
            </div>

            <div className="profile-field">
              <label>Document Type *</label>

              <select
                name="idType"
                value={formData.idType}
                onChange={handleChange}
                required
              >
                <option value="">Select document</option>
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="VOTER_ID">Voter ID</option>
                <option value="DRIVING_LICENSE">Driving Licence</option>
                <option value="PASSPORT">Passport</option>
              </select>
            </div>

            <div
              className="id-upload-area"
              onClick={() => idProofRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  idProofRef.current?.click();
                }
              }}
            >
              {idProof ? (
                <CheckCircle size={30} className="id-upload-success" />
              ) : (
                <Upload size={30} />
              )}

              <h3>
                {idProof ? idProof.name : "Upload Government ID"}
              </h3>

              <p>PDF, JPG or PNG · Maximum 5 MB</p>

              <span>
                {idProof ? "Document selected" : "Click to browse files"}
              </span>

              <input
                ref={idProofRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                hidden
                onChange={handleIdProof}
              />
            </div>

            <div className="id-security-note">
              <ShieldCheck size={18} />

              <p>
                Your identity document will be used only for account
                verification and will be reviewed by the City Mart admin.
              </p>
            </div>
          </section>

          {/* Verification status */}
          <section className="profile-verification-summary">
            <div className="verification-summary-heading">
              <ShieldCheck size={20} />
              <h3>Verification Status</h3>
            </div>

            <div className="verification-summary-row">
              <span>Email Verification</span>

              {emailVerified ? (
                <span className="verified-label">
                  <CheckCircle size={15} /> Verified
                </span>
              ) : (
                <span className="pending-verification">
                  <Clock size={15} /> Pending
                </span>
              )}
            </div>

            <div className="verification-summary-row">
              <span>Phone Verification</span>

              {phoneVerified ? (
                <span className="verified-label">
                  <CheckCircle size={15} /> Verified
                </span>
              ) : (
                <span className="pending-verification">
                  <Clock size={15} /> Pending
                </span>
              )}
            </div>

            <div className="verification-summary-row">
              <span>Government ID Review</span>

              <span className="pending-verification">
                <Clock size={15} /> Pending
              </span>
            </div>
          </section>

          {/* Submit */}
          <div className="profile-submit-area">
            <p>
              Profile approval is required before purchasing shop slots.
            </p>

            <button
              type="submit"
              className="submit-profile-btn"
              disabled={loading || profileLoading}
            >
              {loading
                ? "Submitting..."
                : "Submit Profile for Verification"}
            </button>
          </div>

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
                <label htmlFor="profile-crop-zoom">Zoom</label>

                <input
                  id="profile-crop-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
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

export default OwnerProfile;
