import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = ({ children, title = 'Admin Dashboard' }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
    { label: 'Customer Orders', path: '/admin/orders', icon: '📦' },
    { label: 'Wallpapers (Products)', path: '/admin/products', icon: '🖼️' },
    { label: 'Categories', path: '/admin/categories', icon: '🗂️' },
    { label: 'Brands', path: '/admin/brands', icon: '🏷️' },
  ];

  return (
    <div className="admin-wrapper d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <aside
        className={`admin-sidebar text-white p-3 d-flex flex-column ${sidebarOpen ? 'open' : 'collapsed'}`}
        style={{
          width: sidebarOpen ? '260px' : '75px',
          backgroundColor: '#002b1d',
          transition: 'width 0.25s ease',
          zIndex: 1000,
        }}
      >
        {/* Brand Area */}
        <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-secondary">
          <Link to="/admin/dashboard" className="text-white text-decoration-none d-flex align-items-center gap-2">
            <span className="fs-4">🏠</span>
            {sidebarOpen && (
              <span className="fw-bold fs-5 tracking-tight">
                WHK <span className="text-warning">Admin</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            className="btn btn-sm text-white-50 p-0 border-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle Sidebar"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* Navigation Items */}
        <ul className="nav nav-pills flex-column mb-auto gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <li key={item.path} className="nav-item">
                <Link
                  to={item.path}
                  className={`nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3 ${
                    isActive ? 'bg-success text-white fw-bold shadow-sm' : 'hover-overlay'
                  }`}
                  style={{
                    backgroundColor: isActive ? '#003d29' : 'transparent',
                  }}
                >
                  <span className="fs-5">{item.icon}</span>
                  {sidebarOpen && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Bottom Store & Sign Out Links */}
        <div className="pt-3 border-top border-secondary">
          <Link
            to="/"
            target="_blank"
            className="nav-link text-white-50 d-flex align-items-center gap-2 py-2 px-3 small rounded-3 hover-overlay mb-1"
          >
            <span>🏪</span>
            {sidebarOpen && <span>View Online Store</span>}
          </Link>
          <button
            type="button"
            className="btn btn-link text-danger d-flex align-items-center gap-2 py-2 px-3 text-decoration-none w-100 small text-start rounded-3"
            onClick={handleLogout}
          >
            <span>🚪</span>
            {sidebarOpen && <span className="fw-bold">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content flex-grow-1 d-flex flex-column overflow-hidden">
        {/* Top Navbar */}
        <header className="admin-topbar bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between shadow-sm">
          <div className="d-flex align-items-center gap-3">
            <h4 className="fw-bold mb-0 text-dark fs-5">{title}</h4>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill small">
              Admin Authenticated
            </span>
            <div className="d-flex align-items-center gap-2">
              <div
                className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold"
                style={{ width: '36px', height: '36px' }}
              >
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="d-none d-md-block text-start lh-1">
                <span className="fw-semibold text-dark small d-block">{user?.name || 'Administrator'}</span>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>{user?.email || 'admin@wallpaperhomes.ke'}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="p-4 flex-grow-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
