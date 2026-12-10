
import { Link } from "react-router-dom";
import { Store, MapPin, Mail, Phone } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="city-footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">C</span>
            <span>City<span>Mart</span></span>
          </Link>

          <p>
            Every Store, One Platform.
            Discover local shops, support local businesses
            and connect with your neighbourhood.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-links">
          <h3>For Shop Owners</h3>
          <Link to="/register">Register Your Store</Link>
          <Link to="/login">Owner Login</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <p><MapPin size={17} /> Discover local businesses</p>
          <p><Mail size={17} /> Contact through City Mart</p>
          <p><Store size={17} /> Support Local Businesses</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} City Mart. All rights reserved.</p>
        <span>Every Store, One Platform.</span>
      </div>
    </footer>
  );
}

export default Footer;
