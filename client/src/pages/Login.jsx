import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Headphones, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import API from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <div className="brand">
          <div className="brand-icon">
            <Headphones size={25} />
          </div>
          <span>ServiceFlow</span>
        </div>

        <div className="hero-content">
          <span className="hero-tag">CUSTOMER SUPPORT PLATFORM</span>

          <h1>
            Manage every
            <br />
            customer <span>interaction</span>
            <br />
            in one place.
          </h1>

          <p>
            Simplify customer management, track support tickets,
            and deliver better customer experiences with
            intelligent automation.
          </p>

          <div className="feature-list">
            <div>✓ Centralized customer management</div>
            <div>✓ Smart support ticket tracking</div>
            <div>✓ AI-powered workflow automation</div>
          </div>
        </div>

        <div className="left-footer">
          © 2026 ServiceFlow. All rights reserved.
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">

          <div className="mobile-brand">
            <Headphones size={25} />
            <span>ServiceFlow</span>
          </div>

          <div className="welcome-text">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your credentials to access your CRM dashboard.</p>
          </div>

          <form onSubmit={handleLogin}>

            <label>Email Address</label>

            <div className="input-wrapper">
              <Mail size={19} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>

            <div className="input-wrapper">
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
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="register-text">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </div>

          <div className="security-note">
            <Lock size={14} />
            Secure authentication powered by JWT
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;