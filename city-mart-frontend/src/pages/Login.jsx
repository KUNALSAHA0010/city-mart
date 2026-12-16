
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL = "http://localhost:8080/api";

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      // STEP 1: Initialize or reuse browser session cookie

      const sessionResponse = await fetch(
        `${API_URL}/auth/browser-session`,
        {
          method: "POST",
          credentials: "include"
        }
      );

      if (!sessionResponse.ok) {
        throw new Error(
          "Unable to initialize browser session. Please try again."
        );
      }

      // STEP 2: Login

      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email.trim(),
            password: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid email or password"
        );
      }

      // STEP 3: Save authentication separately in this tab

      sessionStorage.setItem(
        "citymart_token",
        data.token
      );

      sessionStorage.setItem(
        "citymart_user",
        JSON.stringify({
          id: data.id,
          publicId: data.publicId || data.public_id || null,
          name: data.name,
          email: data.email,
          role: data.role
        })
      );

      // Notify Navbar and other components in this tab

      window.dispatchEvent(
        new Event("citymart-auth-changed")
      );

      alert("Welcome to City Mart, " + data.name + "!");

      // STEP 4: Redirect according to role

      if (data.role === "ADMIN") {

        navigate("/admin/dashboard");

      } else if (data.role === "SHOP_OWNER") {

        navigate("/shop-owner/dashboard");

      } else {

        navigate("/");
      }

    } catch (err) {

      setError(
        err.message || "Unable to connect to the server."
      );

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <Link to="/" className="auth-brand">
          <span className="brand-icon">C</span>
          City<span>Mart</span>
        </Link>

        <div className="auth-heading">
          <h1>Welcome Back!</h1>
          <p>Login to continue exploring City Mart.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <div className="auth-input">

            <Mail size={19} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          <label>Password</label>

          <div className="auth-input">

            <Lock size={19} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          {error && (
            <p style={{ color: "red", marginTop: "12px" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </p>

        <Link to="/" className="back-home">
          Back to Homepage
        </Link>

      </div>

    </div>
  );
}

export default Login;
