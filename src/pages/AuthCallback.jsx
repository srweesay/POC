import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { jwtDecode } from "jwt-decode";
import { roleToRoute } from "../auth/roleRoute.js";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [message, setMessage] = useState("Finalizing sign in...");
  const [hasProcessed, setHasProcessed] = useState(false); // New state variable

  useEffect(() => {
    if (hasProcessed) return; // Ensure effect runs only once

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const error = params.get("error");
    const setupToken = params.get("setup_token");

    if (error) {
      setMessage(`Login failed: ${error}`);
      setHasProcessed(true); // Mark as processed
      setTimeout(() => navigate("/"), 2200);
      return;
    }

    if (!token) {
      setMessage("No token found in callback.");
      setHasProcessed(true); // Mark as processed
      setTimeout(() => navigate("/"), 2200);
      return;
    }

    login(token);
    const decoded = jwtDecode(token);
    setMessage("Sign in successful. Redirecting...");
    setHasProcessed(true); // Mark as processed

    const needsCredentialsSetup = params.get("credentialsSet") === "false";

    if (needsCredentialsSetup) {
      if (!setupToken) {
        setMessage("Registration token missing. Please verify with Fayda again.");
        setTimeout(() => navigate("/register"), 1400);
        return;
      }
      setTimeout(
        () => navigate(`/register?setup_token=${encodeURIComponent(setupToken)}`),
        900
      );
    } else {
      setTimeout(() => navigate(roleToRoute(decoded.role || "INVESTOR")), 900);
    }
  }, [login, navigate, hasProcessed]);

  return (
    <div className="card">
      <h2>Fayda Sign-In</h2>
      <p>{message}</p>
    </div>
  );
}
