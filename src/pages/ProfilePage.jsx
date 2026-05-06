import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '/src/context/AuthContext.jsx';
import api from '/src/api/client.js';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    // Fetch user profile details from backend
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get('/auth/me'); // Assuming /auth/me returns full profile
        setProfile(response.data);
        setUsername(response.data.username || ''); // Pre-fill if username exists
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to fetch profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user, navigate]);

  const handleSetCredentials = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!username || !password) {
      setError('Username and password cannot be empty.');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/auth/set-credentials', { username, password });
      setMessage(response.data.message || 'Credentials set successfully!');
      // Optionally, update local user state or redirect
      // For now, just show message
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to set credentials.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return <div className="card">Loading profile...</div>;
  }

  if (error && !profile) {
    return <div className="card error-text">{error}</div>;
  }

  return (
    <div className="profile-page-container">
      <div className="card profile-card">
        <h2>User Profile</h2>
        {profile ? (
          <div>
            <p><strong>Full Name:</strong> {profile.full_name}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            {profile.phone_number && <p><strong>Phone:</strong> {profile.phone_number}</p>}
            {profile.gender && <p><strong>Gender:</strong> {profile.gender}</p>}
            {profile.birthdate && <p><strong>Birthdate:</strong> {profile.birthdate}</p>}
            {/* Add more Fayda-provided fields as needed */}
          </div>
        ) : (
          <p>No profile data available.</p>
        )}

        <h3 style={{ marginTop: '20px' }}>Set Local Login Credentials</h3>
        <form onSubmit={handleSetCredentials}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Choose a username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />

          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Set Credentials'}
          </button>
          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}
        </form>
      </div>
    </div>
  );
}
