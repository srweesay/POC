import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { roleToRoute } from "../auth/roleRoute.js";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user?.role) {
    return <Navigate to={roleToRoute(user.role)} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/internal/login", {
        username: form.identifier,
        password: form.password,
      });
      login(response.data.token);
      navigate(roleToRoute(response.data.user.role_code), { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const startFaydaLogin = async () => {
    setLoading(true);
    setError("");
    try {
      console.log("[Frontend] Starting Fayda login flow...");
      const response = await api.get("/auth/fayda/login");
      console.log("[Frontend] Fayda login response:", response.data);

      if (response.data.mock) {
        console.log("[Frontend] Mock mode detected, calling mock-login...");
        const mockRes = await api.post("/auth/fayda/mock-login");
        console.log("[Frontend] Mock login result:", mockRes.data);
        login(mockRes.data.token);
        if (mockRes.data.credentialsSet === false && mockRes.data.setupToken) {
          navigate(
            `/register?setup_token=${encodeURIComponent(mockRes.data.setupToken)}`,
            { replace: true }
          );
        } else {
          navigate(roleToRoute(mockRes.data.user.role_code), { replace: true });
        }
      } else if (response.data.authorizationUrl) {
        console.log(
          "[Frontend] Redirecting to Fayda:",
          response.data.authorizationUrl
        );
        window.location.href = response.data.authorizationUrl;
      } else {
        setError("Fayda authorization URL not returned from server");
      }
    } catch (e) {
      console.error("[Frontend] Fayda login error:", e);
      setError(
        e?.response?.data?.message || e.message || "Unable to start Fayda login"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={submit}>
        <h2>Secure Login</h2>
        <p>Enter your portal credentials.</p>
        <label>Username / Email</label>
        <input
          value={form.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })}
          placeholder="Enter username or email"
          required
        />
        <label>Password</label>
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="********"
          required
        />
        <div className="auth-btn-row">
          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
          <Link className="register-btn" to="/register">
            Register
          </Link>
        </div>
        <div style={{ marginTop: "14px" }}>
          <button
            type="button"
            onClick={startFaydaLogin}
            disabled={loading}
            className="secondary"
            style={{ width: "100%" }}
          >
            {loading ? "Connecting to Fayda..." : "🔐 Login via Fayda"}
          </button>
        </div>
        <p
          className="hint-text"
          style={{ marginTop: "8px", textAlign: "center" }}
        >
          Secure identity verification via Fayda (ida.fayda.et)
        </p>
        {error ? <p className="error-text">{error}</p> : null}
      </form>
    </div>
  );
}
