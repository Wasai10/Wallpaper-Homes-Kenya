import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('admin@wallpaperhomes.ke');
  const [password, setPassword] = useState('adminpassword123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await adminLogin(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/admin/dashboard');
    } else {
      setError(res.message || 'Invalid administrator login credentials.');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card border-0 shadow rounded-4 overflow-hidden" style={{ maxWidth: '440px', width: '100%' }}>
        {/* Top Header Banner */}
        <div className="p-4 text-center text-white" style={{ backgroundColor: '#002b1d' }}>
          <div className="fs-1 mb-2">🏠</div>
          <h4 className="fw-bold mb-1">Wallpaper Homes Kenya</h4>
          <span className="badge bg-warning text-dark px-3 py-1 rounded-pill small fw-bold">
            Administrator Portal
          </span>
        </div>

        {/* Form Body */}
        <div className="card-body p-4 p-md-5 bg-white">
          <h5 className="fw-bold mb-1 text-dark">Sign In to Dashboard</h5>
          <p className="text-muted small mb-4">Step 4: Administrative Authentication</p>

          {error && (
            <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-dark">Admin Email Address</label>
              <input
                type="email"
                className="form-control rounded-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@wallpaperhomes.ke"
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-dark">Password</label>
              <input
                type="password"
                className="form-control rounded-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 rounded-pill py-2 fw-bold mb-3"
              disabled={loading}
              style={{ backgroundColor: '#003d29', borderColor: '#003d29' }}
            >
              {loading ? 'Authenticating...' : 'Sign In as Administrator'}
            </button>
          </form>

          {/* Quick Help Hint */}
          <div className="bg-light p-3 rounded-3 text-muted small mt-2">
            <span className="fw-bold text-dark d-block mb-1">Default Admin Credentials:</span>
            <span>Email: <code>admin@wallpaperhomes.ke</code></span><br />
            <span>Password: <code>adminpassword123</code></span>
          </div>

          <div className="text-center mt-4">
            <Link to="/" className="text-muted small text-decoration-none">
              ← Return to Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
