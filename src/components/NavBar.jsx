import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { roleToRoute } from '../auth/roleRoute.js';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const goDashboard = () => navigate(roleToRoute(user?.role));

  return (
    <div className="nav-card">
      <Link to="/" className="brand">National Bank Of Ethiopia</Link>
      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#news">News</a>
        <a href="#faq">FAQ</a>
      </div>
      <div>
        {!user ? (
          <Link to="/login" className="login-pill">Login</Link>
        ) : (
          <div className="auth-actions">
            <button className="secondary" onClick={goDashboard}>Dashboard</button>
            <button onClick={logout}>Logout</button>
          </div>
        )}
      </div>
    </div>
  );
}
