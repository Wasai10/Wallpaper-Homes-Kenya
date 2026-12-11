import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../common/Layout';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const result = await register(name, email, password);
    setLoading(false);

    if (result.success) {
      navigate('/account', { replace: true });
    } else {
      setErrorMessage(result.message || 'Registration failed.');
    }
  };

  return (
    <Layout>
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
              <div className="text-center mb-4">
                <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold mb-2">
                  Step 17: Customer Registration
                </span>
                <h2 className="fw-bold text-dark mb-1">Create Account</h2>
                <p className="text-muted small">Join Wallpaper Homes Kenya for orders & personalized recommendations</p>
              </div>

              {errorMessage && (
                <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Full Name *</label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder="e.g. Grace Wanjiku"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Email Address *</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    placeholder="grace@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Phone Number (M-Pesa)</label>
                  <input
                    type="tel"
                    className="form-control rounded-3"
                    placeholder="07XX XXX XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Password (min 6 characters) *</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Create a secure password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-dark">Confirm Password *</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-100 rounded-pill py-2 fw-semibold mb-3"
                >
                  {loading ? 'Creating Account...' : 'Register Account'}
                </button>

                <div className="text-center">
                  <p className="small text-muted mb-0">
                    Already have an account?{' '}
                    <Link to="/login" className="text-success fw-bold text-decoration-none">
                      Sign In
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
