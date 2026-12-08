import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Temporary frontend authentication for testing
    // Customer login: any email with password "customer123"
    // Agent login: any email with password "agent123"
    
    if (password === 'customer123') {
      login(
        { name: 'Test Customer', email },
        'temp-customer-token-' + Date.now(),
        'customer'
      );
      navigate('/my-parcels');
    } else if (password === 'agent123') {
      login(
        { name: 'Test Agent', email },
        'temp-agent-token-' + Date.now(),
        'agent'
      );
      navigate('/agent');
    } else {
      setError('Invalid credentials. Use password "customer123" or "agent123" for testing');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="brand-logo">📦</div>
          <h1 className="brand-title">SwiftParcel</h1>
          <p className="brand-tagline">Fast & Reliable Courier Service</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="form-input"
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
              className="form-input"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-btn">
            Login
          </button>

          <div className="test-credentials">
            <p><strong>Test Credentials:</strong></p>
            <p>Customer: any email + password <code>customer123</code></p>
            <p>Agent: any email + password <code>agent123</code></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
