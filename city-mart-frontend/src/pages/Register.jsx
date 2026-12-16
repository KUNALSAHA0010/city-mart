
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();

  const [role, setRole] = useState("CUSTOMER");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            phoneNumber: formData.phone.trim(),
            role: role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed"
        );
      }

      // Get generated Public ID
      const publicId = data.publicId || data.public_id;

      // Show registration success
      if (publicId) {
        alert(
          `Registration successful!\n\n` +
          `${role === "CUSTOMER" ? "Customer ID" : "Shop Owner ID"}: ${publicId}\n\n` +
          `Please save your ID for future reference.`
        );
      } else {
        alert(
          "Registration successful! Welcome to City Mart.\n\n" +
          "Please login to continue."
        );
      }

      // Redirect to Login
      navigate("/login");

    } catch (error) {
      alert(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">

        <Link to="/" className="auth-brand">
          <span className="brand-icon">C</span>
          City<span>Mart</span>
        </Link>

        <div className="auth-heading">
          <h1>Create Account</h1>
          <p>
            Join City Mart and become part of your local marketplace.
          </p>
        </div>

        <div className="role-selection">

          <button
            type="button"
            className={
              role === "CUSTOMER"
                ? "role-option selected"
                : "role-option"
            }
            onClick={() => setRole("CUSTOMER")}
          >
            <User size={21} />
            <span>Customer</span>
          </button>

          <button
            type="button"
            className={
              role === "SHOP_OWNER"
                ? "role-option selected"
                : "role-option"
            }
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
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : `Create ${role === "CUSTOMER" ? "Customer" : "Shop Owner"} Account`}
          </button>

        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">
          Back to Homepage
        </Link>

      </div>
    </div>
  );
}

export default Register;
