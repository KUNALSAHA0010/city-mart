
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Menu } from "lucide-react";

function Navbar() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/?search=${encodeURIComponent(search.trim())}#stores`);
  }

  return (
    <nav className="navbar">
      <a href="/" className="brand">
        <span className="brand-icon">C</span>
        <span>City<span className="brand-highlight">Mart</span></span>
      </a>

      <div className="nav-location">
        <MapPin size={18} />
        <span>Explore Local Stores</span>
      </div>

      <form className="nav-search" onSubmit={handleSearch}>
        <Search size={19} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search shops and categories..."
        />
        <button type="submit">Search</button>
      </form>

      <div className="nav-actions">
        <button className="login-btn" onClick={() => navigate("/login")}>
          Login
        </button>
        <button className="signup-btn" onClick={() => navigate("/register")}>
          Register
        </button>
      </div>

      <button className="mobile-menu" aria-label="Open menu">
        <Menu />
      </button>
    </nav>
  );
}

export default Navbar;
