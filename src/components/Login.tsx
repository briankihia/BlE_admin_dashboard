import React, { useState } from 'react';

interface LoginProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    try {
      const loginRes = await fetch(`${API_BASE}/api/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!loginRes.ok) {
        throw new Error('Invalid credentials or network issue');
      }

      const tokens = await loginRes.json();
      
      // Fetch User Profile to verify role/is_staff status
      const profileRes = await fetch(`${API_BASE}/api/auth/profile/`, {
        headers: {
          'Authorization': `Bearer ${tokens.access}`,
        },
      });

      if (!profileRes.ok) {
        throw new Error('Failed to fetch user profile');
      }

      const profile = await profileRes.json();

      // Check if user is staff or admin
      if (!profile.is_staff && !profile.is_superuser) {
        throw new Error('Access denied. Administrator privileges required.');
      }

      onLoginSuccess(tokens.access, profile);
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-box">
        <div className="login-header">
          <div className="login-logo">
            <span className="dot"></span>
            ATTENDA
          </div>
          <div className="login-subtitle">Audit Console — JKUAT</div>
        </div>
        
        <div className="login-title">Administrator Authentication</div>

        {error && (
          <div className="login-error">
            <span style={{ marginRight: '6px' }}>✕</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-group">
            <label className="login-label">Username</label>
            <input
              type="text"
              className="login-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
              required
              disabled={loading}
            />
          </div>

          <div className="login-group">
            <label className="login-label">Password</label>
            <input
              type="password"
              className="login-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};
