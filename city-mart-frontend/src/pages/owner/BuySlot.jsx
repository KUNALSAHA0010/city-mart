
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  CheckCircle,
  Gift,
  ArrowLeft,
  Plus,
  PartyPopper,
  ArrowRight,
  LoaderCircle
} from "lucide-react";
import "./BuySlot.css";

const API_BASE_URL = "http://localhost:8080/api";

function BuySlot() {
  const navigate = useNavigate();

  const [slotActivated, setSlotActivated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const handleGetFreeSlot = async () => {
    if (loading) return;

    setMessage("");

    // Check logged-in user in the current tab
    const savedUser = sessionStorage.getItem("citymart_user");
    const token = sessionStorage.getItem("citymart_token");

    if (!savedUser) {
      navigate("/register", {
        state: { role: "SHOP_OWNER" }
      });
      return;
    }

    let user;

    try {
      user = JSON.parse(savedUser);
    } catch {
      sessionStorage.removeItem("citymart_user");
      sessionStorage.removeItem("citymart_token");
      navigate("/login");
      return;
    }

    // Only shop owners can acquire slots
    if (user?.role !== "SHOP_OWNER") {
      navigate("/register", {
        state: { role: "SHOP_OWNER" }
      });
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/shop-owner/slots?quantity=1`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          credentials: "include"
        }
      );

      const responseText = await response.text();

      let responseData = null;

      try {
        responseData = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        responseData = responseText;
      }

      if (!response.ok) {
        const errorMessage =
          responseData?.message ||
          responseData?.detail ||
          responseData?.error ||
          (typeof responseData === "string" ? responseData : null) ||
          "Unable to activate your free slot. Please try again.";

        throw new Error(errorMessage);
      }

      // Backend successfully created the slot
      if (!Array.isArray(responseData) || responseData.length === 0) {
        throw new Error(
          "The server did not return a slot confirmation. Please check your slots before trying again."
        );
      }

      setSlotActivated(true);

    } catch (error) {
      console.error("Shop slot acquisition error:", error);

      setMessage(
        error.message ||
        "Something went wrong while activating your slot."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  // Successful slot activation
  if (slotActivated) {
    return (
      <div className="buy-slot-page">

        <div className="slot-card slot-success-card">

          <div className="slot-icon">
            <PartyPopper size={34} />
          </div>

          <span className="slot-badge">
            <CheckCircle size={15} />
            SLOT ACTIVATED
          </span>

          <h2>Your Free Slot Is Activated!</h2>

          <p className="slot-description">
            Congratulations! Your City Mart shop slot
            has been successfully activated.
          </p>

          <div className="slot-features">

            <div>
              <CheckCircle size={18} />
              One free shop slot activated
            </div>

            <div>
              <CheckCircle size={18} />
              Create one dedicated digital store
            </div>

            <div>
              <CheckCircle size={18} />
              Add products and promotional posters
            </div>

          </div>

          <button
            className="get-slot-btn"
            onClick={() =>
              navigate("/shop-owner/create-store")
            }
          >
            Create Your Store
            <ArrowRight size={19} />
          </button>

          <p className="slot-footer">
            One slot allows you to create one store.
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="buy-slot-page">

      <div className="buy-slot-header">

        <button
          className="back-btn"
          onClick={() =>
            navigate("/shop-owner/dashboard")
          }
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <p className="buy-slot-label">
          CITY MART • SHOP OWNER
        </p>

        <h1>Get Your Shop Slot</h1>

        <p>
          Get a slot to create your digital storefront
          and bring your business online.
        </p>

      </div>

      <div className="slot-card">

        <div className="slot-icon">
          <Store size={34} />
        </div>

        <span className="slot-badge">
          <Gift size={15} />
          LAUNCH OFFER
        </span>

        <h2>City Mart Shop Slot</h2>

        <p className="slot-description">
          Create one dedicated digital store on City Mart.
        </p>

        <div className="slot-price">
          <span className="old-price">₹499</span>
          <h3>₹0</h3>
          <span>FREE</span>
        </div>

        <p className="slot-note">
          Enjoy free shop registration during our launch period.
        </p>

        <div className="slot-features">

          <div>
            <CheckCircle size={18} />
            One slot = One shop
          </div>

          <div>
            <CheckCircle size={18} />
            Dedicated digital storefront
          </div>

          <div>
            <CheckCircle size={18} />
            Add products and promotional posters
          </div>

          <div>
            <CheckCircle size={18} />
            Reach local customers
          </div>

        </div>

        {message && (
          <div className={`slot-message ${messageType}`}>
            {message}
          </div>
        )}

        <button
          className="get-slot-btn"
          onClick={handleGetFreeSlot}
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={19} className="slot-spinner" />
              Activating Slot...
            </>
          ) : (
            <>
              <Plus size={19} />
              Get Your Free Slot
            </>
          )}
        </button>

        <p className="slot-footer">
          No payment required. Limited launch offer.
        </p>

      </div>

    </div>
  );
}

export default BuySlot;
