import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Store,
  Save,
  MapPin,
  Phone,
  FileText,
  LoaderCircle,
  ImagePlus,
  Upload,
  CheckCircle,
  X,
  Copy,
  Check
} from "lucide-react";

import "./ManageStore.css";

const API_URL = "http://localhost:8080/api";

const emptyStore = {
  storeName: "",
  description: "",
  phoneNumber: "",
  storeEmail: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  categoryId: ""
};

const emptyImages = {
  logo: "",
  cover: "",
  image1: "",
  image2: "",
  image3: "",
  image4: ""
};

const imageTypes = [
  { key: "logo", label: "Store Logo", required: true },
  { key: "cover", label: "Cover Image", required: true },
  { key: "image1", label: "Gallery Image 1", required: false },
  { key: "image2", label: "Gallery Image 2", required: false },
  { key: "image3", label: "Gallery Image 3", required: false },
  { key: "image4", label: "Gallery Image 4", required: false }
];

function ManageStore() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(emptyStore);
  const [images, setImages] = useState(emptyImages);
  const [categories, setCategories] = useState([]);

  const [storePublicId, setStorePublicId] = useState("");
  const [basicSetupCompleted, setBasicSetupCompleted] = useState(false);

  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [deleting, setDeleting] = useState("");
  const [finishing, setFinishing] = useState(false);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [success, setSuccess] = useState("");

  const token = sessionStorage.getItem("citymart_token");

  const shopDashboardUrl = `/shop-owner/stores/${storeId}/dashboard`;
  const ownerDashboardUrl = "/shop-owner/dashboard";

  useEffect(() => {
    fetchStore();
    fetchCategories();
  }, [storeId]);

  const getErrorMessage = async (response) => {
    try {
      const data = await response.json();
      return data.message || data.error || "Something went wrong.";
    } catch {
      return "Something went wrong. Please try again.";
    }
  };

  const handleUnauthorized = () => {
    sessionStorage.removeItem("citymart_token");
    sessionStorage.removeItem("citymart_user");

    window.dispatchEvent(new Event("citymart-auth-changed"));

    navigate("/login", { replace: true });
  };

  const showErrorAndScroll = (message) => {
    setError(message);
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleCopyStoreId = async () => {
    if (!storePublicId) return;

    try {
      await navigator.clipboard.writeText(storePublicId);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy Store Public ID:", error);
      showErrorAndScroll("Unable to copy Store Public ID.");
    }
  };

  // Fetch Store Details.
  const fetchStore = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setStorePublicId(data.storePublicId || "");

      setBasicSetupCompleted(
        data.basicSetupCompleted === true ||
        data.status === "COMPLETED"
      );

      setFormData({
        storeName: data.storeName || "",
        description: data.description || "",
        phoneNumber: data.phoneNumber || "",
        storeEmail: data.storeEmail || "",
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        postalCode: data.postalCode || "",
        country: data.country || "India",
        categoryId: data.categoryId ? String(data.categoryId) : ""
      });

      setImages({
        logo: data.logoUrl || "",
        cover: data.coverImageUrl || "",
        image1: data.image1Url || "",
        image2: data.image2Url || "",
        image3: data.image3Url || "",
        image4: data.image4Url || ""
      });

    } catch (err) {
      showErrorAndScroll(
        err.message || "Unable to load store details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch Categories.
  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      setCategoryError("");

      const response = await fetch(`${API_URL}/categories`);

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setCategories(Array.isArray(data) ? data : []);

    } catch (err) {
      setCategoryError(
        err.message || "Unable to load categories."
      );
    } finally {
      setLoadingCategories(false);
    }
  };

  // Handle Form Changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
    setSuccess("");
  };

  // Validate Store Details.
  const validateStoreDetails = () => {
    const requiredFields = [
      ["storeName", "Store name"],
      ["description", "Description"],
      ["phoneNumber", "Phone number"],
      ["address", "Address"],
      ["city", "City"],
      ["state", "State"],
      ["postalCode", "Postal code"],
      ["country", "Country"],
      ["categoryId", "Category"]
    ];

    for (const [field, label] of requiredFields) {
      if (!String(formData[field] || "").trim()) {
        showErrorAndScroll(`${label} is required.`);
        return false;
      }
    }

    if (
      !Number.isInteger(Number(formData.categoryId)) ||
      Number(formData.categoryId) <= 0
    ) {
      showErrorAndScroll("Please select a valid category.");
      return false;
    }

    if (formData.storeEmail.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(formData.storeEmail.trim())) {
        showErrorAndScroll(
          "Please enter a valid store email address."
        );
        return false;
      }
    }

    return true;
  };

  // Public ID is intentionally excluded.
  const buildStoreRequest = () => ({
    storeName: formData.storeName.trim(),
    description: formData.description.trim(),
    phoneNumber: formData.phoneNumber.trim(),
    storeEmail: formData.storeEmail.trim() || null,
    address: formData.address.trim(),
    city: formData.city.trim(),
    state: formData.state.trim(),
    postalCode: formData.postalCode.trim(),
    country: formData.country.trim(),
    categoryId: Number(formData.categoryId)
  });

  // Save Store Details API.
  const saveStoreDetails = async () => {
    const response = await fetch(
      `${API_URL}/shop-owner/stores/${storeId}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(buildStoreRequest())
      }
    );

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      throw new Error(
        "Your session has expired. Please log in again."
      );
    }

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  };

  // Save Changes - For completed basic setup only.
  // After a successful save, return to this Shop Dashboard.
  const handleSaveChanges = async () => {
    if (!validateStoreDetails()) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = await saveStoreDetails();

      navigate(shopDashboardUrl, {
        state: {
          storeId: Number(storeId),
          message: data.message || "Store details updated successfully."
        }
      });

    } catch (err) {
      showErrorAndScroll(
        err.message || "Unable to save store details."
      );
    } finally {
      setSaving(false);
    }
  };

  // Upload Store Images.
  const handleImageUpload = async (imageType, file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showErrorAndScroll("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showErrorAndScroll("Image size must not exceed 5 MB.");
      return;
    }

    try {
      setUploading(imageType);
      setError("");
      setSuccess("");

      const uploadData = new FormData();
      uploadData.append("imageType", imageType);
      uploadData.append("file", file);

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}/images`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: uploadData
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setImages((previous) => ({
        ...previous,
        [imageType]: data.imageUrl
      }));

      const imageLabel =
        imageType === "logo"
          ? "Store logo"
          : imageType === "cover"
            ? "Cover picture"
            : "Gallery image";

      setSuccess(`${imageLabel} updated successfully.`);

    } catch (err) {
      showErrorAndScroll(
        err.message || "Image upload failed."
      );
    } finally {
      setUploading("");
    }
  };

  // Remove Gallery Images.
  // Store logo and cover image cannot be deleted after setup completion.
  const handleDeleteImage = async (imageType) => {
    if (!images[imageType]) return;

    if (
      basicSetupCompleted &&
      (imageType === "logo" || imageType === "cover")
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove this gallery image?`
    );

    if (!confirmed) return;

    try {
      setDeleting(imageType);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}/images/${imageType}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setImages((previous) => ({
        ...previous,
        [imageType]: ""
      }));

      setSuccess("Gallery image removed successfully.");

    } catch (err) {
      showErrorAndScroll(
        err.message || "Unable to remove image."
      );
    } finally {
      setDeleting("");
    }
  };

  // Confirm Basic Setup.
  const handleConfirmSetup = async () => {
    if (!validateStoreDetails()) return;

    if (!images.logo) {
      showErrorAndScroll(
        "Please upload your store logo before confirming setup."
      );
      return;
    }

    if (!images.cover) {
      showErrorAndScroll(
        "Please upload your cover image before confirming setup."
      );
      return;
    }

    try {
      setFinishing(true);
      setError("");
      setSuccess("");

      await saveStoreDetails();

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}/complete`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      navigate(shopDashboardUrl, {
        state: {
          basicSetupCompleted: true,
          storeId: Number(storeId),
          message: data.message
        }
      });

    } catch (err) {
      showErrorAndScroll(
        err.message || "Unable to confirm setup."
      );
    } finally {
      setFinishing(false);
    }
  };

  const actionsDisabled =
    saving ||
    finishing ||
    Boolean(uploading) ||
    Boolean(deleting);

  if (loading) {
    return (
      <div className="manage-store-loading">
        <LoaderCircle
          size={32}
          className="manage-store-spinner"
        />
        <p>Loading store details...</p>
      </div>
    );
  }

  return (
    <div className="manage-store-page">
      <div className="manage-store-container">

        <Link
          to={
            basicSetupCompleted
              ? shopDashboardUrl
              : ownerDashboardUrl
          }
          className="manage-store-back"
        >
          <ArrowLeft size={17} />
          {basicSetupCompleted
            ? "Back to Shop Dashboard"
            : "Back to Owner Dashboard"}
        </Link>

        <div className="manage-store-heading">
          <div>
            <h1>
              {basicSetupCompleted
                ? "Edit Store Details"
                : "Complete Store Setup"}
            </h1>

            <p>
              {basicSetupCompleted
                ? "Update your store information and save your changes."
                : "Enter your store information and confirm your basic setup."}
            </p>
          </div>

          <div className="manage-store-heading-icon">
            <Store size={27} />
          </div>
        </div>

        {error && (
          <div className="manage-store-alert manage-store-error">
            {error}
          </div>
        )}

        {categoryError && (
          <div className="manage-store-alert manage-store-error">
            {categoryError}
          </div>
        )}

        {success && (
          <div className="manage-store-alert manage-store-success">
            {success}
          </div>
        )}

        {/* STORE INFORMATION */}
        <div className="manage-store-card">

          <div className="manage-store-section-title">
            <Store size={23} />
            <div>
              <h2>Store Information</h2>
              <p>Enter the basic information about your store.</p>
            </div>
          </div>

          <div className="manage-store-field manage-store-full manage-store-public-id-section">
            <label htmlFor="storePublicId">Store Public ID</label>

            <div className="manage-store-public-id-wrapper">
              <input
                id="storePublicId"
                type="text"
                value={storePublicId || "Not available"}
                readOnly
                className="manage-store-public-id-input"
              />

              <button
                type="button"
                className="manage-store-copy-id-btn"
                onClick={handleCopyStoreId}
                disabled={!storePublicId}
              >
                {copied ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy ID
                  </>
                )}
              </button>
            </div>

            <small>
              This is your permanent Store Public ID. It cannot be changed.
            </small>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field">
              <label htmlFor="storeName">Store Name *</label>
              <input
                id="storeName"
                name="storeName"
                value={formData.storeName}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="categoryId">Store Category *</label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                disabled={loadingCategories || categories.length === 0}
                required
              >
                <option value="">
                  {loadingCategories
                    ? "Loading categories..."
                    : "Select a category"}
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              {categories.length === 0 && !loadingCategories && (
                <small>No categories are currently available.</small>
              )}
            </div>

            <div className="manage-store-field manage-store-full">
              <label htmlFor="description">Store Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                maxLength={1000}
                required
              />
            </div>

          </div>

          <div className="manage-store-divider" />

          <div className="manage-store-section-title">
            <Phone size={22} />
            <div>
              <h2>Contact Information</h2>
              <p>Provide contact details for your customers.</p>
            </div>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field">
              <label htmlFor="phoneNumber">Contact Number *</label>
              <input
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                maxLength={20}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="storeEmail">Store Email ID</label>
              <input
                id="storeEmail"
                name="storeEmail"
                type="email"
                value={formData.storeEmail}
                onChange={handleChange}
                maxLength={150}
                placeholder="example@yourstore.com"
              />
              <small className="manage-store-optional">Optional</small>
            </div>

          </div>

          <div className="manage-store-divider" />

          <div className="manage-store-section-title">
            <MapPin size={22} />
            <div>
              <h2>Store Location</h2>
              <p>Enter your shop's address and location.</p>
            </div>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field manage-store-full">
              <label htmlFor="address">Address *</label>
              <input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                maxLength={255}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="city">City *</label>
              <input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="state">State *</label>
              <input
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="postalCode">Postal Code *</label>
              <input
                id="postalCode"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                maxLength={15}
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="country">Country *</label>
              <input
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

          </div>

        </div>

        {/* STORE IMAGES */}
        <div className="manage-store-card manage-store-image-card">

          <div className="manage-store-section-title">
            <ImagePlus size={23} />
            <div>
              <h2>Store Images</h2>
              <p>
                Add your logo, cover image and optional gallery images.
              </p>
            </div>
          </div>

          <div className="manage-store-image-grid">

            {imageTypes.map((image) => {
              const isProtectedImage =
                basicSetupCompleted &&
                (image.key === "logo" || image.key === "cover");

              const imageActionLabel =
                image.key === "logo"
                  ? images.logo
                    ? "Change Logo"
                    : "Upload Logo"
                  : image.key === "cover"
                    ? images.cover
                      ? "Change Cover Picture"
                      : "Upload Cover Picture"
                    : images[image.key]
                      ? "Change Image"
                      : "Upload Image";

              return (
                <div
                  className="manage-store-image-item"
                  key={image.key}
                >

                  <div className="manage-store-image-heading">
                    <label>
                      {image.label}
                      {image.required && (
                        <span className="manage-store-required"> *</span>
                      )}
                    </label>

                    {images[image.key] && (
                      <span className="manage-store-uploaded">
                        <CheckCircle size={14} />
                        Uploaded
                      </span>
                    )}
                  </div>

                  <div className="manage-store-image-preview">
                    {images[image.key] ? (
                      <img
                        src={images[image.key]}
                        alt={image.label}
                      />
                    ) : (
                      <div className="manage-store-image-placeholder">
                        <ImagePlus size={30} />
                        <span>No image uploaded</span>
                      </div>
                    )}
                  </div>

                  <div className="manage-store-image-actions">

                    <label
                      className="manage-store-upload-button"
                      htmlFor={`upload-${image.key}`}
                    >
                      {uploading === image.key ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="manage-store-spinner"
                          />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload size={16} />
                          {imageActionLabel}
                        </>
                      )}
                    </label>

                    <input
                      id={`upload-${image.key}`}
                      type="file"
                      accept="image/*"
                      disabled={actionsDisabled}
                      onChange={(event) => {
                        const file = event.target.files?.[0];

                        if (file) {
                          handleImageUpload(image.key, file);
                        }

                        event.target.value = "";
                      }}
                      hidden
                    />

                    {images[image.key] && !isProtectedImage && (
                      <button
                        type="button"
                        className="manage-store-remove-image"
                        onClick={() => handleDeleteImage(image.key)}
                        disabled={actionsDisabled}
                      >
                        {deleting === image.key ? (
                          <LoaderCircle
                            size={15}
                            className="manage-store-spinner"
                          />
                        ) : (
                          <X size={15} />
                        )}

                        {deleting === image.key
                          ? "Removing..."
                          : "Remove Image"}
                      </button>
                    )}

                  </div>

                  <small>
                    {image.required
                      ? "Required for basic setup. Maximum 5 MB."
                      : "Optional. Maximum 5 MB."}
                  </small>

                </div>
              );
            })}

          </div>

          <div className="manage-store-image-note">
            <FileText size={18} />
            <p>
              Your store logo and cover image are required.
              Gallery images are optional.
            </p>
          </div>

        </div>

        {/* ACTION BUTTONS */}
        <div className="manage-store-card manage-store-common-actions">

          <Link
            to={
              basicSetupCompleted
                ? shopDashboardUrl
                : ownerDashboardUrl
            }
            className="manage-store-cancel"
          >
            Cancel
          </Link>

          {basicSetupCompleted ? (
            <button
              type="button"
              className="manage-store-save"
              onClick={handleSaveChanges}
              disabled={actionsDisabled}
            >
              {saving ? (
                <LoaderCircle
                  size={17}
                  className="manage-store-spinner"
                />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          ) : (
            <button
              type="button"
              className="manage-store-finish"
              onClick={handleConfirmSetup}
              disabled={actionsDisabled}
            >
              {finishing ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="manage-store-spinner"
                  />
                  Confirming Setup...
                </>
              ) : (
                <>
                  <CheckCircle size={17} />
                  Confirm Setup
                </>
              )}
            </button>
          )}

        </div>

      </div>
    </div>
  );
}

export default ManageStore;