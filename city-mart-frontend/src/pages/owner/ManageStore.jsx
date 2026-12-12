
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Store,
  Save,
  MapPin,
  Phone,
  FileText,
  LoaderCircle
} from "lucide-react";
import "./ManageStore.css";

const API_URL = "http://localhost:8080/api";

const emptyStore = {
  storeName: "",
  description: "",
  phoneNumber: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  categoryId: ""
};

function ManageStore() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(emptyStore);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("citymart_token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!storeId) {
      setError("Store ID is missing. Please open a shop from your dashboard.");
      setLoading(false);
      return;
    }

    const fetchStore = async () => {
      try {
        const response = await fetch(
          `${API_URL}/shop-owner/stores/${storeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load shop details.");
        }

        setFormData({
          storeName: data.storeName || "",
          description: data.description || "",
          phoneNumber: data.phoneNumber || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          postalCode: data.postalCode || "",
          country: data.country || "India",
          categoryId: data.categoryId ?? ""
        });
      } catch (err) {
        setError(err.message || "Something went wrong while loading the shop.");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [storeId, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("citymart_token");

    if (!token) {
      navigate("/login");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const requestBody = {
        ...formData,
        categoryId: formData.categoryId
          ? Number(formData.categoryId)
          : null
      };

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(requestBody)
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update shop details."
        );
      }

      setSuccess("Shop details updated successfully.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="manage-store-loading">
        <LoaderCircle className="manage-store-spinner" size={32} />
        <p>Loading shop details...</p>
      </div>
    );
  }

  return (
    <div className="manage-store-page">
      <div className="manage-store-container">

        <Link
          to="/shop-owner/dashboard"
          className="manage-store-back"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="manage-store-heading">
          <div>
            <h1>Manage Shop</h1>
            <p>Update the information of your registered shop.</p>
          </div>

          <div className="manage-store-heading-icon">
            <Store size={25} />
          </div>
        </div>

        {error && (
          <div className="manage-store-alert manage-store-error">
            {error}
          </div>
        )}

        {success && (
          <div className="manage-store-alert manage-store-success">
            {success}
          </div>
        )}

        <form className="manage-store-card" onSubmit={handleSubmit}>

          <div className="manage-store-section-title">
            <Store size={20} />
            <div>
              <h2>Basic Shop Information</h2>
              <p>Tell customers about your shop.</p>
            </div>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field">
              <label htmlFor="storeName">Shop Name *</label>
              <input
                id="storeName"
                name="storeName"
                type="text"
                value={formData.storeName}
                onChange={handleChange}
                placeholder="Enter shop name"
                required
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="categoryId">Category ID</label>
              <input
                id="categoryId"
                name="categoryId"
                type="number"
                min="1"
                value={formData.categoryId}
                onChange={handleChange}
                placeholder="Enter category ID"
              />
              <small>
                We'll replace this with a category dropdown after confirming
                your category API response.
              </small>
            </div>

            <div className="manage-store-field manage-store-full">
              <label htmlFor="description">Shop Description</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your shop and what you offer"
              />
            </div>

          </div>

          <div className="manage-store-divider" />

          <div className="manage-store-section-title">
            <Phone size={20} />
            <div>
              <h2>Contact Information</h2>
              <p>How customers can contact your shop.</p>
            </div>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field">
              <label htmlFor="phoneNumber">Phone Number</label>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="Enter contact number"
              />
            </div>

          </div>

          <div className="manage-store-divider" />

          <div className="manage-store-section-title">
            <MapPin size={20} />
            <div>
              <h2>Shop Location</h2>
              <p>Keep your shop address up to date.</p>
            </div>
          </div>

          <div className="manage-store-grid">

            <div className="manage-store-field manage-store-full">
              <label htmlFor="address">Full Address</label>
              <textarea
                id="address"
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
                placeholder="Building, street, area"
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="state">State</label>
              <input
                id="state"
                name="state"
                type="text"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter state"
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="postalCode">PIN Code</label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder="Enter PIN code"
              />
            </div>

            <div className="manage-store-field">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                name="country"
                type="text"
                value={formData.country}
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="manage-store-actions">
            <Link
              to="/shop-owner/dashboard"
              className="manage-store-cancel"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="manage-store-save"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle className="manage-store-spinner" size={18} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default ManageStore;
