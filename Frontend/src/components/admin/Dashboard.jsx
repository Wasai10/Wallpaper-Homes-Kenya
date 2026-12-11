import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { FALLBACK_WALLPAPERS, FALLBACK_CATEGORIES } from '../../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_products: FALLBACK_WALLPAPERS.length,
    total_categories: FALLBACK_CATEGORIES.length,
    total_brands: 4,
    total_stock_rolls: FALLBACK_WALLPAPERS.reduce((sum, p) => sum + (p.stock_quantity || 0), 0),
    low_stock_count: FALLBACK_WALLPAPERS.filter((p) => (p.stock_quantity || 0) <= 30).length,
    featured_count: FALLBACK_WALLPAPERS.filter((p) => p.is_featured).length,
  });
  const [recentProducts, setRecentProducts] = useState(FALLBACK_WALLPAPERS.slice(0, 5));

  useEffect(() => {
    // Attempt live fetch from Backend API
    const token = localStorage.getItem('whk_auth_token');
    if (token) {
      fetch('http://127.0.0.1:8000/api/v1/admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && data.stats) {
            setStats(data.stats);
            if (data.recent_products && data.recent_products.length > 0) {
              setRecentProducts(data.recent_products);
            }
          }
        })
        .catch(() => {
          // Graceful offline fallback already loaded
        });
    }
  }, []);

  return (
    <AdminLayout title="Overview & Store Analytics (Step 5)">
      {/* 4 Top KPI Cards */}
      <div className="row g-4 mb-4">
        {/* Total Wallpapers */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold text-uppercase">Total Wallpapers</span>
              <span className="fs-4">🖼️</span>
            </div>
            <h2 className="fw-bold fs-2 text-dark mb-1">{stats.total_products}</h2>
            <small className="text-success fw-medium">
              Active in storefront
            </small>
          </div>
        </div>

        {/* Categories */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold text-uppercase">Active Categories</span>
              <span className="fs-4">🗂️</span>
            </div>
            <h2 className="fw-bold fs-2 text-dark mb-1">{stats.total_categories}</h2>
            <small className="text-muted">
              Textured, Floral, Marble & more
            </small>
          </div>
        </div>

        {/* Total Inventory Stock */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold text-uppercase">Total Stock (Rolls)</span>
              <span className="fs-4">📦</span>
            </div>
            <h2 className="fw-bold fs-2 text-dark mb-1">{stats.total_stock_rolls}</h2>
            <small className="text-success fw-medium">
              Standard 5.33 m² rolls
            </small>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold text-uppercase">Stock Alerts</span>
              <span className="fs-4">⚠️</span>
            </div>
            <h2 className="fw-bold fs-2 text-danger mb-1">{stats.low_stock_count}</h2>
            <small className="text-danger fw-medium">
              Rolls needing restock
            </small>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <h5 className="fw-bold mb-3 fs-6">Quick Administrative Actions</h5>
        <div className="d-flex flex-wrap gap-3">
          <Link to="/admin/products/create" className="btn btn-primary rounded-pill px-4 fw-bold">
            + Add New Wallpaper (Step 8)
          </Link>
          <Link to="/admin/categories" className="btn btn-outline-dark rounded-pill px-4 fw-medium">
            Manage Categories (Step 6)
          </Link>
          <Link to="/admin/brands" className="btn btn-outline-dark rounded-pill px-4 fw-medium">
            Manage Brands (Step 7)
          </Link>
          <Link to="/" target="_blank" className="btn btn-light rounded-pill px-4 fw-medium text-muted">
            Open Customer Storefront ↗
          </Link>
        </div>
      </div>

      {/* Recent Inventory Table (Step 10: Show product in admin panel) */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="card-header bg-white py-3 px-4 d-flex justify-content-between align-items-center border-bottom">
          <h5 className="fw-bold mb-0 fs-6">Recent Wallpaper Inventory</h5>
          <Link to="/admin/products" className="text-success small fw-bold text-decoration-none">
            View All ({stats.total_products}) →
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light small text-muted text-uppercase">
              <tr>
                <th className="ps-4">Wallpaper</th>
                <th>Category</th>
                <th>Price / Roll</th>
                <th>Roll Coverage</th>
                <th>Stock Level</th>
                <th className="pe-4 text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => (
                <tr key={p.id}>
                  <td className="ps-4 py-3">
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={p.primary_image}
                        alt={p.name}
                        className="rounded-2"
                        style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                      />
                      <div>
                        <strong className="text-dark d-block text-truncate" style={{ maxWidth: '240px' }}>
                          {p.name}
                        </strong>
                        <small className="text-muted">Pattern: {p.pattern || 'Textured'}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {p.category?.name || 'Wallpaper'}
                    </span>
                  </td>
                  <td className="fw-bold text-dark">
                    KSh {Number(p.price).toLocaleString()}
                  </td>
                  <td className="text-muted small">
                    ~{p.coverage_area || 5.33} m²
                  </td>
                  <td>
                    <span
                      className={`badge rounded-pill ${
                        (p.stock_quantity || 0) <= 20
                          ? 'bg-danger-subtle text-danger'
                          : 'bg-success-subtle text-success'
                      }`}
                    >
                      {p.stock_quantity || 0} rolls in stock
                    </span>
                  </td>
                  <td className="pe-4 text-end">
                    <Link
                      to={`/admin/products/edit/${p.id}`}
                      className="btn btn-sm btn-outline-dark rounded-pill px-3"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
