import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { FALLBACK_WALLPAPERS, FALLBACK_CATEGORIES } from '../../services/api';

const ProductManager = () => {
  const [products, setProducts] = useState(FALLBACK_WALLPAPERS);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    const token = localStorage.getItem('whk_auth_token');
    fetch('http://127.0.0.1:8000/api/v1/admin/products', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && data.data && data.data.length > 0) {
          setProducts(data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this wallpaper design?')) return;
    const token = localStorage.getItem('whk_auth_token');
    try {
      await fetch(`http://127.0.0.1:8000/api/v1/admin/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
    } catch (e) {}

    setProducts((prev) => prev.filter((p) => p.id !== id));
    setAlertMsg({ type: 'success', text: 'Wallpaper deleted successfully.' });
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.pattern?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !selectedCategory || p.category?.slug === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <AdminLayout title="Wallpaper Products (Steps 10 & 11: Show, Update & Delete)">
      {alertMsg.text && (
        <div className={`alert alert-${alertMsg.type} rounded-4 alert-dismissible fade show`} role="alert">
          {alertMsg.text}
          <button type="button" className="btn-close" onClick={() => setAlertMsg({ type: '', text: '' })}></button>
        </div>
      )}

      {/* Action and Filter Header */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
            <input
              type="text"
              className="form-control rounded-pill"
              placeholder="Search wallpaper by name, pattern..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <select
              className="form-select rounded-pill"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {FALLBACK_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-3 text-md-end">
            <Link to="/admin/products/create" className="btn btn-primary rounded-pill px-4 fw-bold w-100 w-md-auto">
              + New Wallpaper
            </Link>
          </div>
        </div>
      </div>

      {/* Wallpapers Table */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="card-header bg-white py-3 px-4 border-bottom">
          <h5 className="fw-bold mb-0 fs-6">
            Wallpaper Inventory ({filteredProducts.length} of {products.length})
          </h5>
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light small text-muted text-uppercase">
              <tr>
                <th className="ps-4">Preview</th>
                <th>Wallpaper Name</th>
                <th>Category</th>
                <th>Price / Roll</th>
                <th>Coverage</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="pe-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td className="ps-4 py-3">
                    <img
                      src={p.primary_image}
                      alt={p.name}
                      className="rounded-3 shadow-sm"
                      style={{ width: '56px', height: '56px', objectFit: 'cover' }}
                    />
                  </td>
                  <td>
                    <strong className="text-dark d-block mb-1">{p.name}</strong>
                    <small className="text-muted">Pattern: {p.pattern || 'Standard'} • Color: {p.color || 'Multi'}</small>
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
                      {p.stock_quantity || 0} rolls
                    </span>
                  </td>
                  <td>
                    {p.is_featured && <span className="badge bg-warning text-dark me-1">Featured</span>}
                    {p.is_on_offer && <span className="badge bg-info text-dark">Offer</span>}
                  </td>
                  <td className="pe-4 text-end">
                    <div className="btn-group btn-group-sm">
                      <Link
                        to={`/product/${p.slug}`}
                        target="_blank"
                        className="btn btn-outline-secondary rounded-pill me-1 px-3"
                        title="View in Customer Storefront"
                      >
                        View
                      </Link>
                      <Link
                        to={`/admin/products/edit/${p.id}`}
                        className="btn btn-outline-dark rounded-pill me-1 px-3"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger rounded-pill px-3"
                        onClick={() => handleDelete(p.id)}
                      >
                        Delete
                      </button>
                    </div>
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

export default ProductManager;
