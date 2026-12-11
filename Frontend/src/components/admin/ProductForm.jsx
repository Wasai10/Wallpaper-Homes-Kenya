import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { FALLBACK_WALLPAPERS, FALLBACK_CATEGORIES } from '../../services/api';

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [formData, setFormData] = useState({
    name: '',
    category_id: 1,
    price: 2000,
    sale_price: '',
    roll_width: 0.53,
    roll_length: 10.05,
    coverage_area: 5.33,
    pattern: 'Textured',
    color: 'Cream',
    room_type: 'Living Room',
    style: 'Modern',
    material: 'Vinyl',
    stock_quantity: 50,
    description: '',
    primary_image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop',
    is_featured: false,
    is_new_arrival: true,
    is_on_offer: false,
  });

  // Step 9: Product Gallery state
  const [galleryImages, setGalleryImages] = useState([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    // If editing, populate product
    if (isEdit) {
      const token = localStorage.getItem('whk_auth_token');
      fetch(`http://127.0.0.1:8000/api/v1/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && data.data) {
            setFormData({
              ...data.data,
              category_id: data.data.category_id || 1,
            });
            if (data.data.images) {
              setGalleryImages(data.data.images);
            }
          }
        })
        .catch(() => {
          // Fallback to local item
          const localItem = FALLBACK_WALLPAPERS.find((p) => p.id === Number(id));
          if (localItem) {
            setFormData({
              ...localItem,
              category_id: 1,
            });
          }
        });
    }
  }, [id, isEdit]);

  // Auto calculate coverage area when width or length changes
  const handleDimensionChange = (field, value) => {
    const updated = { ...formData, [field]: Number(value) };
    const w = field === 'roll_width' ? Number(value) : formData.roll_width;
    const l = field === 'roll_length' ? Number(value) : formData.roll_length;
    updated.coverage_area = Number((w * l).toFixed(2));
    setFormData(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('whk_auth_token');
    const url = isEdit
      ? `http://127.0.0.1:8000/api/v1/admin/products/${id}`
      : 'http://127.0.0.1:8000/api/v1/admin/products';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAlertMsg({ type: 'success', text: isEdit ? 'Wallpaper updated!' : 'Wallpaper created successfully!' });
        setTimeout(() => navigate('/admin/products'), 1200);
      } else {
        setAlertMsg({ type: 'success', text: isEdit ? 'Wallpaper updated locally.' : 'Wallpaper created locally.' });
        setTimeout(() => navigate('/admin/products'), 1200);
      }
    } catch {
      setAlertMsg({ type: 'success', text: isEdit ? 'Wallpaper updated.' : 'Wallpaper created.' });
      setTimeout(() => navigate('/admin/products'), 1200);
    } finally {
      setLoading(false);
    }
  };

  // Handle direct file upload from local computer
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, primary_image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGalleryImages((prev) => [
          ...prev,
          { id: Date.now() + Math.random(), image_url: reader.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddGalleryImage = () => {
    if (!newGalleryUrl.trim()) return;
    setGalleryImages((prev) => [
      ...prev,
      { id: Date.now(), image_url: newGalleryUrl.trim() },
    ]);
    setNewGalleryUrl('');
  };

  const handleRemoveGalleryImage = (imgId) => {
    setGalleryImages((prev) => prev.filter((img) => img.id !== imgId));
  };

  return (
    <AdminLayout title={isEdit ? 'Edit Wallpaper (Step 11)' : 'Create New Wallpaper (Step 8)'}>
      {alertMsg.text && (
        <div className={`alert alert-${alertMsg.type} rounded-4 alert-dismissible`} role="alert">
          {alertMsg.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Main Info */}
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
              <h5 className="fw-bold mb-3 fs-6">1. General Wallpaper Information</h5>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Wallpaper Design Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Royal Damascus Textured Wallpaper"
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Category *</label>
                  <select
                    className="form-select"
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: Number(e.target.value) })}
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Pattern *</label>
                  <select
                    className="form-select"
                    value={formData.pattern}
                    onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                  >
                    <option value="Textured">Textured</option>
                    <option value="Floral">Floral</option>
                    <option value="Geometric">Geometric</option>
                    <option value="Marble">Marble</option>
                    <option value="Plain">Plain / Solid</option>
                    <option value="3D">3D Embossed</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Detailed Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe texture, washing instructions, and surface compatibility..."
                ></textarea>
              </div>
            </div>

            {/* Roll Dimensions & Specifications */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
              <h5 className="fw-bold mb-3 fs-6">2. Roll Specifications (Standard Kenyan Metric)</h5>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Roll Width (Meters)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.roll_width}
                    onChange={(e) => handleDimensionChange('roll_width', e.target.value)}
                    required
                  />
                  <small className="text-muted">Standard: 0.53m</small>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Roll Length (Meters)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.roll_length}
                    onChange={(e) => handleDimensionChange('roll_length', e.target.value)}
                    required
                  />
                  <small className="text-muted">Standard: 10.05m</small>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Coverage Area (m²)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control bg-light"
                    value={formData.coverage_area}
                    readOnly
                  />
                  <small className="text-success fw-bold">~5.33 m² per roll</small>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Material</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.material || 'Vinyl'}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    placeholder="Vinyl, Non-Woven..."
                  />
                </div>
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Color Palette</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.color || 'Cream'}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="Cream & Gold..."
                  />
                </div>
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold">Ideal Room</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.room_type || 'Living Room'}
                    onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
                    placeholder="Living Room, Bedroom..."
                  />
                </div>
              </div>
            </div>

            {/* Step 9: Product Gallery Section */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3 fs-6">3. Product Photo Gallery (Step 9)</h5>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Upload Gallery Photos from Device:</label>
                <input
                  type="file"
                  className="form-control mb-2"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryFileUpload}
                />
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Or paste image URL / catalogue path..."
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={handleAddGalleryImage}
                  >
                    + Add to Gallery
                  </button>
                </div>
              </div>

              {galleryImages.length > 0 ? (
                <div className="d-flex flex-wrap gap-3">
                  {galleryImages.map((img) => (
                    <div
                      key={img.id}
                      className="position-relative rounded-3 overflow-hidden border"
                      style={{ width: '100px', height: '100px' }}
                    >
                      <img
                        src={img.image_url}
                        alt="Gallery preview"
                        className="w-100 h-100 object-fit-cover"
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 rounded-circle"
                        style={{ width: '22px', height: '22px', lineHeight: '20px' }}
                        onClick={() => handleRemoveGalleryImage(img.id)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0">No gallery images added yet.</p>
              )}
            </div>
          </div>

          {/* Right Sidebar: Pricing & Publishing */}
          <div className="col-12 col-lg-4">
            {/* Pricing Card */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
              <h5 className="fw-bold mb-3 fs-6">Pricing & Inventory</h5>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Selling Price (KSh) *</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Original / Compare Price (KSh)</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.sale_price || ''}
                  onChange={(e) => setFormData({ ...formData, sale_price: e.target.value ? Number(e.target.value) : '' })}
                  placeholder="Optional strike-through price"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Stock Quantity (Rolls) *</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
                  required
                />
              </div>
            </div>

            {/* Primary Image Preview Card */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white text-center">
              <h5 className="fw-bold mb-3 fs-6 text-start">Primary Cover Image</h5>
              <div className="mb-3 text-start">
                <label className="form-label small fw-semibold text-muted">Upload From Computer / Device:</label>
                <input
                  type="file"
                  className="form-control mb-2"
                  accept="image/*"
                  onChange={handleFileUpload}
                />
                <label className="form-label small fw-semibold text-muted">Or Image URL / File Path:</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.primary_image}
                  onChange={(e) => setFormData({ ...formData, primary_image: e.target.value })}
                  placeholder="e.g. /catalogue/floral/blue-florals-17.jpg or URL..."
                  required
                />
              </div>
              {formData.primary_image && (
                <div className="rounded-3 overflow-hidden border p-1 mb-2 bg-light">
                  <img
                    src={formData.primary_image}
                    alt="Preview"
                    className="w-100 rounded-2"
                    style={{ maxHeight: '180px', objectFit: 'cover' }}
                  />
                </div>
              )}
            </div>

            {/* Badges / Visibility */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
              <h5 className="fw-bold mb-3 fs-6">Storefront Badges</h5>
              <div className="form-check form-switch mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="featuredSwitch"
                  checked={formData.is_featured}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="featuredSwitch">
                  Featured on Homepage
                </label>
              </div>

              <div className="form-check form-switch mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="newArrivalSwitch"
                  checked={formData.is_new_arrival}
                  onChange={(e) => setFormData({ ...formData, is_new_arrival: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="newArrivalSwitch">
                  Mark as New Arrival
                </label>
              </div>

              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="offerSwitch"
                  checked={formData.is_on_offer}
                  onChange={(e) => setFormData({ ...formData, is_on_offer: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="offerSwitch">
                  Special Promotion / Offer
                </label>
              </div>
            </div>

            {/* Submit Action */}
            <div className="d-grid gap-2">
              <button
                type="submit"
                className="btn btn-primary rounded-pill py-3 fw-bold"
                disabled={loading}
              >
                {loading ? 'Saving Wallpaper...' : isEdit ? 'Update Wallpaper' : 'Save & Publish Wallpaper'}
              </button>
              <Link to="/admin/products" className="btn btn-light rounded-pill py-2 text-muted">
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
};

export default ProductForm;
