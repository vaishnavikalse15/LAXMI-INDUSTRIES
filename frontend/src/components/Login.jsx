import React, { useState } from 'react';
import './Login.css';
import API_BASE_URL from "../api";

fetch(`${API_BASE_URL}/users`);
const Login = ({ onLogin }) => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginId, password })
      });

      const data = await response.json();
      console.log("Login response:", data);
     console.log(import.meta.env.VITE_API_BASE_URL);

      if (data.success) {
        // Session object as per old format
        const session = {
          userId: data.user._id,
          userName: data.user.name,
          userRole: data.user.role,
          loginId: data.user.email,
          loginTime: new Date().toISOString()
        };
        localStorage.setItem('laxmi_session', JSON.stringify(session));
        onLogin(data.user);
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Server error. Please check if backend is running on port 5002');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-icon">
          <div className="logo-text">LC</div>
        </div>

        <h1>LAXMI CONTRACTOR</h1>
        <p className="subtitle">Enterprise Workforce Management System</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>
              <i className="fas fa-envelope"></i> Email / Login ID
            </label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="input-group">
            <label>
              <i className="fas fa-lock"></i> Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>}
            {loading ? ' Logging in...' : ' Login'}
          </button>
        </form>

        {/* Optional: Show demo credentials (comment out if not needed) */}
        {/* <div className="demo-creds">
          <strong>📋 LAXMI CONTRACTOR Login Credentials:</strong>
          <div className="creds-grid">
            <div>👑 Admin: admin@laxmi.com / admin123</div>
            <div>👔 CEO: ceo@laxmi.com / ceo123</div>
            <div>📋 HR: hr@laxmi.com / hr123</div>
            <div>🏭 Production: production@laxmi.com / ph123</div>
            <div>👷 Contractor: contractor@laxmi.com / contractor123</div>
          </div>
          <small>New admins created by Admin can also log in with their email/password.</small>
        </div> */}

        {error && <div className="error-msg">{error}</div>}
      </div>
    </div>
  );
};

export default Login;