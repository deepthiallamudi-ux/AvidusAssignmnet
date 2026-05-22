import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginUser } from '../../services/api';
import '../styles/LoginForm.css';

const LoginForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginUser(email, password);
      login(response.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to login');
    } finally {
      setLoading(false);
    }
  };

  const fillAdminCredentials = () => {
    setEmail('admin@avidus.com');
    setPassword('admin123');
  };

  const fillUserCredentials = () => {
    setEmail('user@avidus.com');
    setPassword('user123');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>AVIDUS Admin Dashboard</h1>
        <p className="subtitle">Welcome Back</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="demo-section">
          <p className="demo-title">Demo Credentials</p>
          <button type="button" className="demo-btn admin-demo" onClick={fillAdminCredentials}>
            Admin User
          </button>
          <button type="button" className="demo-btn user-demo" onClick={fillUserCredentials}>
            Regular User
          </button>
          <p className="demo-hint">Seed the backend before using demo credentials</p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
