import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../common/Layout';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Account = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container py-5 text-center">
          <div className="card border-0 bg-light rounded-4 p-5 mx-auto" style={{ maxWidth: '520px' }}>
            <span className="fs-1 mb-2">👤</span>
            <h4 className="fw-bold mb-2">Customer Account Access</h4>
            <p className="text-muted small mb-4">
              Please sign in to view your profile, wallpaper roll calculations, and order history.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Link to="/login" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-outline-dark rounded-pill px-4 py-2 fw-semibold">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <Layout>
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item"><Link to="/" className="text-decoration-none text-muted">Home</Link></li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">Customer Account</li>
          </ol>
        </nav>

        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold mb-2">
              Step 23: Customer Account Portal
            </span>
            <h1 className="fw-bold fs-2 text-dark mb-1">My Account</h1>
            <p className="text-muted small mb-0">Welcome back, {user?.name}!</p>
          </div>
          <button onClick={handleSignOut} className="btn btn-outline-danger rounded-pill px-4 py-2 btn-sm fw-semibold">
            Sign Out
          </button>
        </div>

        <div className="row g-4">
          {/* Left Column: Profile Card & Quick Stats */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center mb-4">
              <div
                className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold"
                style={{ width: '80px', height: '80px', fontSize: '2rem' }}
              >
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h5 className="fw-bold mb-1">{user?.name}</h5>
              <p className="text-muted small mb-3">{user?.email}</p>
              <span className="badge bg-light text-dark px-3 py-1 rounded-pill border small">
                {user?.role === 'admin' ? 'Store Administrator' : 'Verified Customer'}
              </span>
            </div>

            {/* Account Quick Navigation */}
            <div className="card border-0 shadow-sm rounded-4 p-3">
              <div className="list-group list-group-flush small">
                <Link to="/my-orders" className="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-3 border-0">
                  <span className="fw-semibold">📦 My Wallpaper Orders</span>
                  <span className="badge bg-success rounded-pill">View</span>
                </Link>
                <Link to="/cart" className="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-3 border-0">
                  <span className="fw-semibold">🛒 Current Shopping Cart</span>
                  <span className="badge bg-light text-dark rounded-pill border">{totalItems} rolls</span>
                </Link>
                <Link to="/shop" className="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-3 border-0">
                  <span className="fw-semibold">✨ Explore New Wallpaper Collections</span>
                  <span className="text-muted">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Preferences, Wall Dimensions & Physical Store */}
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="fw-bold mb-3">Customer Profile & Delivery Details</h5>
              <div className="row g-3 small">
                <div className="col-12 col-md-6">
                  <label className="text-muted d-block">Full Legal Name</label>
                  <span className="fw-semibold text-dark fs-6">{user?.name}</span>
                </div>
                <div className="col-12 col-md-6">
                  <label className="text-muted d-block">Email Address</label>
                  <span className="fw-semibold text-dark fs-6">{user?.email}</span>
                </div>
                <div className="col-12 col-md-6">
                  <label className="text-muted d-block">Default Delivery Location</label>
                  <span className="fw-semibold text-dark fs-6">Nairobi County, Kenya</span>
                </div>
                <div className="col-12 col-md-6">
                  <label className="text-muted d-block">Preferred Wallpaper Coverage</label>
                  <span className="fw-semibold text-dark fs-6">Standard Roll (5.33 m² per roll)</span>
                </div>
              </div>
            </div>

            {/* Physical Shop & Appointments (Module G & H) */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-1">Physical Store & Consultations</h5>
                  <p className="text-muted small mb-0">Visit our Nairobi showroom or book an appointment</p>
                </div>
                <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill">Open 8am - 6pm</span>
              </div>

              <div className="p-3 bg-light rounded-3 mb-3 small">
                <p className="mb-1"><strong>📍 Showroom Address:</strong> Westlands Commercial Center, Ring Road, Nairobi, Kenya</p>
                <p className="mb-1"><strong>📞 Direct Contact:</strong> +254 700 123 456 / +254 722 000 000</p>
                <p className="mb-0"><strong>💬 WhatsApp Helpline:</strong> Quick wallpaper roll guidance available daily</p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <a
                  href="https://wa.me/254700123456?text=Hello%20Wallpaper%20Homes%20Kenya,%20I%20would%20like%20to%20inquire%20about%20wallpapers"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-success rounded-pill px-4 py-2 btn-sm fw-semibold"
                >
                  Chat on WhatsApp
                </a>
                <Link to="/my-orders" className="btn btn-outline-dark rounded-pill px-4 py-2 btn-sm fw-semibold">
                  Track Existing Orders
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Account;
