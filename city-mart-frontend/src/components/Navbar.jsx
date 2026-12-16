
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  MapPin,
  Search,
  UserRound,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  CircleUserRound
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
import "./Navbar.css";

const API_URL = "http://localhost:8080/api";

function Navbar() {

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [location, setLocation] = useState("");
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileMenuRef = useRef(null);

  // CHECK LOGIN STATUS IN CURRENT TAB

  const loadUser = () => {

    const savedUser =
      sessionStorage.getItem("citymart_user");

    if (savedUser) {

      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }

    } else {

      setUser(null);
    }
  };

  useEffect(() => {

    loadUser();

    const handleAuthChange = () => {
      loadUser();
      setMenuOpen(false);
    };

    window.addEventListener(
      "citymart-auth-changed",
      handleAuthChange
    );

    return () => {
      window.removeEventListener(
        "citymart-auth-changed",
        handleAuthChange
      );
    };

  }, []);

  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE OR PRESSING ESCAPE

  useEffect(() => {

    const handleOutsideClick = (event) => {

      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {

      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "touchstart",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {

      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "touchstart",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };

  }, []);

  // CLOSE DROPDOWN WHEN NAVIGATING

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // STORE DISCOVERY VISIBILITY

  const showStoreDiscovery =
    pathname === "/" || pathname.startsWith("/store/");

  // NAVIGATE TO SEARCH RESULTS

  const goToResults = (
    selectedLocation,
    coords = null
  ) => {

    const params = new URLSearchParams();

    if (selectedLocation) {
      params.set("location", selectedLocation);
    }

    if (coords) {
      params.set("lat", coords.latitude);
      params.set("lng", coords.longitude);
    }

    navigate(`/?${params.toString()}`);

    setTimeout(() => {

      document.getElementById("local-stores")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

    }, 300);
  };

  // SEARCH HANDLER

  const handleSearch = (e) => {

    e.preventDefault();

    if (!location.trim()) {
      alert("Please enter your city or area.");
      return;
    }

    goToResults(location.trim());
  };

  // CURRENT LOCATION HANDLER

  const handleCurrentLocation = (e) => {

    e.preventDefault();

    if (!navigator.geolocation) {
      alert("Location is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(

      (position) => {

        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        alert("Location detected successfully!");

        goToResults("Current location", coords);
      },

      () => {

        alert(
          "Unable to detect location. Please allow location access."
        );
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  // LOGOUT HANDLER

  const handleLogout = async () => {

    if (loggingOut) return;

    setLoggingOut(true);

    try {

      const token =
        sessionStorage.getItem("citymart_token");

      // Invalidate this account on the backend.
      // Keep the shared browser cookie for other accounts.

      if (token) {

        const response = await fetch(
          `${API_URL}/auth/logout`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          console.error(
            "Backend logout could not be confirmed."
          );
        }
      }

    } catch (error) {

      console.error("Logout request failed:", error);

    } finally {

      // Clear only this tab's authentication.

      sessionStorage.removeItem("citymart_token");
      sessionStorage.removeItem("citymart_user");

      setUser(null);
      setMenuOpen(false);
      setLoggingOut(false);

      window.dispatchEvent(
        new Event("citymart-auth-changed")
      );

      navigate("/");
    }
  };

  const isShopOwner =
    user?.role === "SHOP_OWNER";

  const isAdmin =
    user?.role === "ADMIN";

  const publicId =
    user?.publicId || user?.public_id;

  const roleLabel = isAdmin
    ? "Admin"
    : isShopOwner
      ? "Shop Owner"
      : "Customer";

  // HIDE NAVBAR ON REGISTER PAGE

  if (pathname === "/register") {
    return null;
  }

  // COMPACT NAVBAR ON LOGIN PAGE

  if (pathname === "/login") {

    return (
      <header className="city-navbar auth-navbar">

        <Link to="/" className="brand-logo">

          <span className="brand-icon">C</span>

          <span>
            City<span>Mart</span>
          </span>

        </Link>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>

      </header>
    );
  }

  return (

    <header className="city-navbar">

      {/* BRAND LOGO */}

      <Link to="/" className="brand-logo">

        <span className="brand-icon">C</span>

        <span>
          City<span>Mart</span>
        </span>

      </Link>

      {/* STORE DISCOVERY */}

      {showStoreDiscovery && (

        <>

          <Link
            to="/#local-stores"
            className="explore-link"
            onClick={handleCurrentLocation}
          >
            <MapPin size={19} />
            Explore Local Stores
          </Link>

          <form
            className="navbar-search"
            onSubmit={handleSearch}
          >

            <MapPin size={20} />

            <input
              type="text"
              placeholder="Enter city or area..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <button type="submit">
              <Search size={17} />
              Search
            </button>

          </form>

        </>
      )}

      {/* NAVBAR ACTIONS */}

      <div className="navbar-actions">

        {!user ? (

          <>

            <Link
              to="/login"
              className="login-button"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="register-button"
            >
              Register
            </Link>

          </>

        ) : (

          <div
            className="profile-menu"
            ref={profileMenuRef}
          >

            <button
              type="button"
              className="profile-trigger"
              onClick={() =>
                setMenuOpen((previous) => !previous)
              }
              aria-expanded={menuOpen}
              aria-label="Open user menu"
            >

              <span className="profile-avatar">

                {user.name?.charAt(0).toUpperCase() || (
                  <UserRound size={20} />
                )}

              </span>

              <span className="profile-name">
                {user.name}
              </span>

              <ChevronDown
                size={17}
                className={
                  menuOpen ? "chevron-rotated" : ""
                }
              />

            </button>

            {menuOpen && (

              <div className="profile-dropdown">

                {/* USER INFORMATION */}

                <div className="dropdown-user-info">

                  <strong>{user.name}</strong>

                  <span>{user.email}</span>

                  <strong className="dropdown-public-id">
                    {publicId || "ID not available"}
                  </strong>

                  <small>{roleLabel}</small>

                </div>

                <div className="dropdown-divider" />

                {/* ADMIN DASHBOARD */}

                {isAdmin && (

                  <Link
                    to="/admin/dashboard"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={18} />
                    Admin Dashboard
                  </Link>

                )}

                {/* SHOP OWNER DASHBOARD */}

                {isShopOwner && (

                  <Link
                    to="/shop-owner/dashboard"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={18} />
                    My Dashboard
                  </Link>

                )}

                {/* PROFILE */}

                {!isAdmin && (

                  <Link
                    to={
                      isShopOwner
                        ? "/shop-owner/profile"
                        : "/customer/profile"
                    }
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <CircleUserRound size={18} />
                    My Profile
                  </Link>

                )}

                {/* LOGOUT */}

                <button
                  type="button"
                  className="dropdown-item logout-item"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >

                  <LogOut size={18} />

                  {loggingOut ? "Logging out..." : "Logout"}

                </button>

              </div>

            )}

          </div>

        )}

      </div>

    </header>
  );
}

export default Navbar;
