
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

function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [location, setLocation] = useState("");
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const profileMenuRef = useRef(null);

  // Check login status
  const loadUser = () => {
    const savedUser = localStorage.getItem("citymart_user");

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

  // Close dropdown when clicking outside or pressing Escape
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

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close dropdown when navigating to another page
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Show search and Explore Local Stores only on browsing pages
  const showStoreDiscovery =
    pathname === "/" || pathname.startsWith("/store/");

  // Navigate to search results
  const goToResults = (selectedLocation, coords = null) => {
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
      document.getElementById("local-stores")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 300);
  };

  // Search handler
  const handleSearch = (e) => {
    e.preventDefault();

    if (!location.trim()) {
      alert("Please enter your city or area.");
      return;
    }

    goToResults(location.trim());
  };

  // Current location handler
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
        alert("Unable to detect location. Please allow location access.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("citymart_token");
    localStorage.removeItem("citymart_user");

    setUser(null);
    setMenuOpen(false);

    window.dispatchEvent(new Event("citymart-auth-changed"));

    navigate("/");
  };

  const isShopOwner = user?.role === "SHOP_OWNER";

  // Get public ID
  const publicId = user?.publicId || user?.public_id;

  // Get role label
  const roleLabel = isShopOwner ? "Shop Owner" : "Customer";

  // Hide navbar on Register page
  if (pathname === "/register") {
    return null;
  }

  // Compact navbar on Login page
  if (pathname === "/login") {
    return (
      <header className="city-navbar auth-navbar">
        <Link to="/" className="brand-logo">
          <span className="brand-icon">C</span>
          <span>City<span>Mart</span></span>
        </Link>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>
      </header>
    );
  }

  return (
    <header className="city-navbar">

      {/* Brand Logo */}
      <Link to="/" className="brand-logo">
        <span className="brand-icon">C</span>
        <span>City<span>Mart</span></span>
      </Link>

      {/* Store Discovery */}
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

          <form className="navbar-search" onSubmit={handleSearch}>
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

      {/* Navbar Actions */}
      <div className="navbar-actions">

        {!user ? (
          <>
            <Link to="/login" className="login-button">
              Login
            </Link>

            <Link to="/register" className="register-button">
              Register
            </Link>
          </>
        ) : (
          <div className="profile-menu" ref={profileMenuRef}>

            <button
              type="button"
              className="profile-trigger"
              onClick={() => setMenuOpen((previous) => !previous)}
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
                className={menuOpen ? "chevron-rotated" : ""}
              />
            </button>

            {menuOpen && (
              <div className="profile-dropdown">

                {/* User Information */}
                <div className="dropdown-user-info">

                  {/* Name */}
                  <strong>{user.name}</strong>

                  {/* Email */}
                  <span>{user.email}</span>

                  {/* Public ID */}
                  <strong className="dropdown-public-id">
                    {publicId || "ID not available"}
                  </strong>

                  {/* Customer / Shop Owner */}
                  <small>{roleLabel}</small>

                </div>

                <div className="dropdown-divider" />

                {/* Shop Owner Dashboard */}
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

                {/* Profile */}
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

                {/* Logout */}
                <button
                  type="button"
                  className="dropdown-item logout-item"
                  onClick={handleLogout}
                >
                  <LogOut size={18} />
                  Logout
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
