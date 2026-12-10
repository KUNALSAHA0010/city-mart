
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Search } from "lucide-react";
import { useState } from "react";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");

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

  const handleSearch = (e) => {
    e.preventDefault();

    if (!location.trim()) {
      alert("Please enter your city or area.");
      return;
    }

    goToResults(location.trim());
  };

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

  return (
    <header className="city-navbar">

      <Link to="/" className="brand-logo">
        <span className="brand-icon">C</span>
        <span>City<span>Mart</span></span>
      </Link>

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

      <div className="navbar-actions">
        <Link to="/login" className="login-button">Login</Link>
        <Link to="/register" className="register-button">Register</Link>
      </div>

    </header>
  );
}

export default Navbar;
