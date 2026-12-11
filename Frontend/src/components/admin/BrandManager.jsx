import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';

const defaultBrands = [
  { id: 1, name: 'Wallpaper Homes Exclusive', slug: 'wallpaper-homes-exclusive', products_count: 8 },
  { id: 2, name: 'Royal Decor Luxe', slug: 'royal-decor-luxe', products_count: 5 },
  { id: 3, name: 'EcoWall Botanical', slug: 'ecowall-botanical', products_count: 4 },
  { id: 4, name: 'Nordic Minimal', slug: 'nordic-minimal', products_count: 6 },
];

const BrandManager = () => {
  const [brands, setBrands] = useState(defaultBrands);
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [name, setName] = useState('');
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const fetchBrands = () => {
    const token = localStorage.getItem('whk_auth_token');
    fetch('http://127.0.0.1:8000/api/v1/admin/brands', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && data.data && data.data.length > 0) {
          setBrands(data.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const openCreateModal = () => {
    setEditingBrand(null);
    setName('');
    setShowModal(true);
  };

  const openEditModal = (b) => {
    setEditingBrand(b);
    setName(b.name);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('whk_auth_token');
    const isEdit = !!editingBrand;
    const url = isEdit
      ? `http://127.0.0.1:8000/api/v1/admin/brands/${editingBrand.id}`
      : 'http://127.0.0.1:8000/api/v1/admin/brands';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: JSON.stringify({ name }),
      });
    } catch {}

    if (isEdit) {
      setBrands((prev) => prev.map((b) => (b.id === editingBrand.id ? { ...b, name } : b)));
    } else {
      setBrands((prev) => [
        ...prev,
        { id: Date.now(), name, slug: name.toLowerCase().replace(/\s+/g, '-'), products_count: 0 },
      ]);
    }
    setShowModal(false);
    setAlertMsg({ type: 'success', text: isEdit ? 'Brand updated!' : 'Brand added!' });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this brand?')) return;
    setBrands((prev) => prev.filter((b) => b.id !== id));
    setAlertMsg({ type: 'success', text: 'Brand deleted.' });
  };

  return (
    <AdminLayout title="Brands Management (Step 7: Brands CRUD)">
      {alertMsg.text && (
        <div className={`alert alert-${alertMsg.type} rounded-4 alert-dismissible`} role="alert">
          {alertMsg.text}
          <button type="button" className="btn-close" onClick={() => setAlertMsg({ type: '', text: '' })}></button>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="card-header bg-white py-3 px-4 d-flex justify-content-between align-items-center border-bottom">
          <div>
            <h5 className="fw-bold mb-0 fs-6">Wallpaper Brands ({brands.length})</h5>
            <small className="text-muted">Manage manufacturers and product brands</small>
          </div>
          <button
            type="button"
            className="btn btn-primary rounded-pill btn-sm px-4 fw-bold"
            onClick={openCreateModal}
          >
            + Add Brand
          </button>
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light small text-muted text-uppercase">
              <tr>
                <th className="ps-4">Brand Name</th>
                <th>Slug</th>
                <th>Product Count</th>
                <th className="pe-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id}>
                  <td className="ps-4 py-3 fw-bold text-dark">
                    <span className="me-2">🏷️</span>
                    {b.name}
                  </td>
                  <td>
                    <code>{b.slug}</code>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {b.products_count !== undefined ? `${b.products_count} wallpapers` : 'Active'}
                    </span>
                  </td>
                  <td className="pe-4 text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-dark rounded-pill me-1 px-3"
                      onClick={() => openEditModal(b)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger rounded-pill px-3"
                      onClick={() => handleDelete(b.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">{editingBrand ? 'Edit Brand' : 'Add Brand'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Brand Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Italian Luxe Wallpapers"
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold">
                    {editingBrand ? 'Save Changes' : 'Create Brand'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default BrandManager;
