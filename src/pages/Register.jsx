import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { roleToRoute } from "../auth/roleRoute.js";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  nationalId: "",
  safeKeepingAgent: "",
  username: "",
  password: "",
};

export default function Register() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const registrationToken = params.get("setup_token") || params.get("reg_token");
  const [banks, setBanks] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const phase = useMemo(
    () => (registrationToken ? "form" : "fayda"),
    [registrationToken]
  );

  useEffect(() => {
    if (!registrationToken) return;
    try {
      const payload = jwtDecode(registrationToken);
      const normalizedName = (payload.fullName || "").trim();
      const safeFullName =
        normalizedName.toLowerCase() === "unknown user" ? "" : normalizedName;
      const [firstName = "", ...rest] = safeFullName.split(" ");
      setForm((prev) => ({
        ...prev,
        firstName,
        lastName: rest.join(" "),
        email: payload.email || "",
        phoneNumber: payload.phoneNumber || "",
        nationalId: payload.nationalId || "",
      }));
    } catch (e) {
      setError("Registration token is invalid. Please verify with Fayda again.");
    }
  }, [registrationToken]);

  useEffect(() => {
    if (phase !== "form") return;
    const loadBanks = async () => {
      try {
        const response = await api.get("/auth/register/banks");
        setBanks(response.data?.banks || []);
      } catch (e) {
        setBanks([]);
      }
    };
    loadBanks();
  }, [phase]);

  if (user?.role && phase !== "form") {
    return <Navigate to={roleToRoute(user.role)} replace />;
  }

  const startFayda = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/auth/fayda/register/start");
      if (response.data.mock) {
        const mockRes = await api.post("/auth/fayda/register/mock");
        setParams({ reg_token: mockRes.data.registrationToken });
      } else if (response.data.authorizationUrl) {
        window.location.href = response.data.authorizationUrl;
      } else {
        setError("Fayda authorization URL not returned from server");
      }
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          e.message ||
          "Unable to start Fayda registration"
      );
    } finally {
      setLoading(false);
    }
  };

  const onFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/auth/register/create-account", {
        registrationToken,
        ...form,
      });
      setMessage(response.data.message || "Username and password created successfully.");
      logout();
      setTimeout(() => navigate("/login", { replace: true }), 1400);
    } catch (e2) {
      setError(e2?.response?.data?.message || "Account creation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-card">
        <h2>Investor Registration</h2>
        {phase === "fayda" ? (
          <>
            <p>
              Verify your identity with Fayda first, then complete your investor
              account setup.
            </p>
            <button
              onClick={startFayda}
              disabled={loading}
              style={{ width: "100%" }}
            >
              {loading ? "Connecting to Fayda..." : "Verify via Fayda"}
            </button>
          </>
        ) : (
          <form onSubmit={submit}>
            <p>Identity verified successfully. Complete your registration.</p>
            <label>First Name</label>
            <input
              value={form.firstName}
              onChange={(e) => onFieldChange("firstName", e.target.value)}
              required
            />
            <label>Last Name</label>
            <input
              value={form.lastName}
              onChange={(e) => onFieldChange("lastName", e.target.value)}
              required
            />
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => onFieldChange("email", e.target.value)}
              required
            />
            <label>Phone Number</label>
            <input
              value={form.phoneNumber}
              onChange={(e) => onFieldChange("phoneNumber", e.target.value)}
              required
            />
            <label>National ID</label>
            <input value={form.nationalId} readOnly />
            <label>Safe Keeping Agent</label>
            <select
              value={form.safeKeepingAgent}
              onChange={(e) => onFieldChange("safeKeepingAgent", e.target.value)}
              required
            >
              <option value="">Select Ethiopian Bank</option>
              {banks.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
            <label>User Name</label>
            <input
              value={form.username}
              onChange={(e) => onFieldChange("username", e.target.value)}
              required
            />
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => onFieldChange("password", e.target.value)}
              required
            />
            <button type="submit" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Submitting..." : "Submit"}
            </button>
          </form>
        )}
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </div>
  );
}
