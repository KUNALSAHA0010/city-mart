
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  FileText,
  Tag
} from "lucide-react";

import "./CreateStore.css";

const API_URL = "http://localhost:8080/api";

function CreateStore() {
  const navigate = useNavigate();

  const [checkingSlots, setCheckingSlots] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [slotError, setSlotError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [error, setError] = useState("");

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    storeName: "",
    categoryId: "",
    description: "",
    phoneNumber: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: ""
  });

  // Check available shop slots
  useEffect(() => {
    const checkSlots = async () => {
      try {
        const token = localStorage.getItem("citymart_token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(
          `${API_URL}/shop-owner/slots/my`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to check your purchased slots.");
        }

        const slots = await response.json();

        const availableSlots = Array.isArray(slots)
          ? slots.filter(slot => slot.status === "AVAILABLE")
          : [];

        if (availableSlots.length === 0) {
          navigate("/shop-owner/buy-slot", { replace: true });
          return;
        }

        setCheckingSlots(false);
      } catch (err) {
        setSlotError(err.message);
        setCheckingSlots(false);
      }
    };

    checkSlots();
  }, [navigate]);

  // Fetch active categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
          throw new Error("Unable to load store categories.");
        }

        const data = await response.json();

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        setCategoryError(err.message);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Create store through backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.categoryId) {
      setError("Please select a store category.");
      return;
    }

    const token = localStorage.getItem("citymart_token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setSubmitting(true);

      const requestData = {
        storeName: formData.storeName.trim(),
        categoryId: Number(formData.categoryId),
        description: formData.description.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.postalCode.trim(),
        country: formData.country.trim()
      };

      const response = await fetch(
        `${API_URL}/shop-owner/stores`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(requestData)
        }
      );

      const responseText = await response.text();

      let responseData = {};

      try {
        responseData = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          responseText ||
          "Store creation failed."
        );
      }

      // Store was successfully created.
      // Its purchased slot is consumed by the backend.
      navigate("/shop-owner/dashboard", {
        replace: true,
        state: {
          storeCreated: true,
          store: responseData
        }
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSlots) {
    return (
      <div className="create-store-page">
        <div className="create-store-container">
          <p>Checking your available shop slots...</p>
        </div>
      </div>
    );
  }

  if (slotError) {
    return (
      <div className="create-store-page">
        <div className="create-store-container">
          <p className="error-message">{slotError}</p>

          <button onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="create-store-page">
      <div className="create-store-container">

        {/* Header */}
        <div className="create-store-header">
          <button
            type="button"
            className="back-button"
            onClick={() => navigate("/shop-owner/dashboard")}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="create-store-title">
            <div className="create-store-icon">
              <Store size={28} />
            </div>

            <div>
              <h1>Create Your Store</h1>
              <p>
                Set up your store and start building your online presence.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          className="create-store-form"
          onSubmit={handleSubmit}
        >

          <div className="form-section-heading">
            <Store size={20} />
            <h2>Basic Store Information</h2>
          </div>

          {/* Store Name */}
          <div className="form-group">
            <label htmlFor="storeName">Store Name *</label>

            <input
              id="storeName"
              type="text"
              name="storeName"
              placeholder="Enter your store name"
              value={formData.storeName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="categoryId">
              <Tag size={16} />
              Store Category *
            </label>

            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              disabled={loadingCategories || !!categoryError}
            >
              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map(category => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            {categoryError && (
              <p className="error-message">
                {categoryError}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">
              <FileText size={16} />
              Store Description *
            </label>

            <textarea
              id="description"
              name="description"
              placeholder="Describe your store and the products or services you offer"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="form-section-heading">
            <MapPin size={20} />
            <h2>Contact & Location Details</h2>
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="phoneNumber">
              <Phone size={16} />
              Contact Number *
            </label>

            <input
              id="phoneNumber"
              type="tel"
              name="phoneNumber"
              placeholder="Enter contact number"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          {/* Address */}
          <div className="form-group">
            <label htmlFor="address">Street Address *</label>

            <input
              id="address"
              type="text"
              name="address"
              placeholder="Enter street address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          {/* City and State */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City *</label>

              <input
                id="city"
                type="text"
                name="city"
                placeholder="Enter city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="state">State *</label>

              <input
                id="state"
                type="text"
                name="state"
                placeholder="Enter state"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Postal Code and Country */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="postalCode">Postal Code *</label>

              <input
                id="postalCode"
                type="text"
                name="postalCode"
                placeholder="Enter postal code"
                value={formData.postalCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="country">Country *</label>

              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
              >
                <option value="">Select country</option>
                <option value="India">India</option>
                <option value="Bangladesh">Bangladesh</option>
                <option value="Nepal">Nepal</option>
                <option value="Bhutan">Bhutan</option>
                <option value="Sri Lanka">Sri Lanka</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Singapore">Singapore</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="create-store-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/shop-owner/dashboard")}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-button"
              disabled={
                submitting ||
                loadingCategories ||
                categories.length === 0 ||
                !!categoryError
              }
            >
              {submitting ? "Creating Store..." : "Create Store"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateStore;
