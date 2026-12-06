
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Store,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff
} from "lucide-react";

function Register() {
  const [role, setRole] = useState("CUSTOMER");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    storeName: ""
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (role === "SHOP_OWNER" && !formData.storeName.trim()) {
      alert("Please enter your store name.");
      return;
    }

    // Backend registration will be connected later.
    alert("Registration interface working! Backend integration is pending.");
  }

  return (
    <div className="auth-page">
      <div className="auth-card register-card">

        <Link to="/" className="auth-brand">
          <span className="brand-icon">C</span>
          City<span>Mart</span>
        </Link>

        <div className="auth-heading">
          <h1>Create Account</h1>
          <p>Join City Mart and become part of your local marketplace.</p>
        </div>

        <div className="role-selection">
          <button
            type="button"
            className={role === "CUSTOMER" ? "role-option selected" : "role-option"}
            onClick={() => setRole("CUSTOMER")}
          >
            <User size={21} />
            <span>Customer</span>
          </button>

          <button
            type="button"
            className={role === "SHOP_OWNER" ? "role-option selected" : "role-option"}
            onClick={() => setRole("SHOP_OWNER")}
          >
            <Store size={21} />
            <span>Shop Owner</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <div className="auth-input">
            <User size={19} />
            <input
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Phone Number</label>
          <div className="auth-input">
            <Phone size={19} />
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          {role === "SHOP_OWNER" && (
            <>
              <label>Store Name</label>
              <div className="auth-input">
                <Store size={19} />
                <input
                  name="storeName"
                  placeholder="Enter your business name"
                  value={formData.storeName}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          <label>Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="auth-submit">
            Create {role === "CUSTOMER" ? "Customer" : "Shop Owner"} Account
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">
          Back to Homepage
        </Link>

      </div>
    </div>
  );
}

export default Register;
