
import { Search, ShoppingBag, MapPin, Menu } from "lucide-react";

function Navbar() {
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

      <div className="nav-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search shops, products and services..."
        />
        <button>Search</button>
      </div>

      <div className="nav-actions">
        <button className="login-btn">Login</button>
        <button className="signup-btn">Register</button>
      </div>

      <button className="mobile-menu" aria-label="Open menu">
        <Menu />
      </button>
    </nav>
  );
}

export default Navbar;