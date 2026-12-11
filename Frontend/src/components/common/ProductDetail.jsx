import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addedToast, setAddedToast] = useState(false);

  // Quick Calculator State
  const [wallWidth, setWallWidth] = useState(4);
  const [wallHeight, setWallHeight] = useState(2.8);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    window.scrollTo(0, 0);

    api.getProduct(slug).then((res) => {
      if (isMounted) {
        setProduct(res.product);
        setRelated(res.related || []);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading || !product) {
    return (
      <Layout>
        <div className="container py-5 text-center min-vh-50 d-flex align-items-center justify-content-center">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading Wallpaper Details...</span>
          </div>
        </div>
      </Layout>
    );
  }

  // Calculator Math: Wall Area / Roll Coverage (standard ~5.33m² with 10% pattern repeat waste)
  const wallArea = (wallWidth * wallHeight) || 0;
  const coverageWithWaste = (product.coverage_area || 5.33) * 0.9;
  const estimatedRolls = wallArea > 0 ? Math.ceil(wallArea / coverageWithWaste) : 0;
  const estimatedCost = estimatedRolls * Number(product.price);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const handleApplyCalculatedRolls = () => {
    if (estimatedRolls > 0) {
      setQuantity(estimatedRolls);
    }
  };

  const isLiked = isWishlisted(product.id);

  return (
    <Layout>
      <div className="container py-4">
        {/* Breadcrumb Navigation */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/shop" className="text-decoration-none text-muted">Shop Wallpapers</Link>
            </li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Added Toast Notification */}
        {addedToast && (
          <div className="alert alert-success d-flex align-items-center justify-content-between rounded-pill py-2 px-4 shadow-sm mb-4">
            <span>
              <strong>Success!</strong> Added {quantity} roll{quantity > 1 ? 's' : ''} of {product.name} to your cart.
            </span>
            <Link to="/cart" className="btn btn-sm btn-outline-success rounded-pill fw-bold ms-3">
              View Cart
            </Link>
          </div>
        )}

        <div className="row g-5">
          {/* Left: Product Images Gallery */}
          <div className="col-12 col-lg-6">
            <div className="product-detail-media rounded-4 overflow-hidden position-relative p-4 bg-light text-center">
              <button
                type="button"
                className={`wishlist-heart-btn position-absolute top-0 end-0 m-3 ${isLiked ? 'liked' : ''}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Save to Wishlist"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill={isLiked ? '#ef4444' : 'none'}
                  stroke={isLiked ? '#ef4444' : '#4b5563'}
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>

              <img
                src={product.primary_image}
                alt={product.name}
                className="img-fluid rounded-3 shadow-sm main-wallpaper-img"
                style={{ maxHeight: '460px', width: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* Right: Product Specifications & Purchase Action */}
          <div className="col-12 col-lg-6">
            <div className="product-detail-info">
              <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2 fw-semibold mb-2">
                {product.category?.name || 'Wallpaper'}
              </span>

              <h1 className="fw-bold fs-2 text-dark mb-2">{product.name}</h1>

              {/* Rating & Stock */}
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="d-flex align-items-center gap-1 text-warning">
                  <span>★</span>
                  <span className="fw-bold text-dark">{product.rating || '4.9'}</span>
                  <span className="text-muted small">({product.reviews_count || 34} reviews)</span>
                </div>
                <span className="text-muted">|</span>
                <span className="badge bg-light text-dark border">
                  In Stock: {product.stock_quantity || 40} rolls
                </span>
              </div>

              {/* Price */}
              <div className="d-flex align-items-baseline gap-2 mb-4">
                <span className="fs-2 fw-bold text-dark">
                  KSh {Number(product.price).toLocaleString()}
                </span>
                <span className="text-muted">/ roll</span>
                {product.sale_price && (
                  <span className="text-muted text-decoration-line-through ms-2">
                    KSh {Number(product.sale_price).toLocaleString()}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-muted mb-4 leading-relaxed">
                {product.description}
              </p>

              {/* Technical Specifications Matrix */}
              <div className="card border-0 bg-light rounded-4 p-3 mb-4">
                <h6 className="fw-bold mb-3 text-dark">Roll Specifications</h6>
                <div className="row g-2 small">
                  <div className="col-6">
                    <span className="text-muted">Roll Width:</span>{' '}
                    <strong>{product.roll_width || 0.53} meters</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Roll Length:</span>{' '}
                    <strong>{product.roll_length || 10.05} meters</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Coverage Area:</span>{' '}
                    <strong>~{product.coverage_area || 5.33} m² / roll</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Material:</span>{' '}
                    <strong>{product.material || 'Heavy Embossed Vinyl'}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Pattern:</span>{' '}
                    <strong>{product.pattern || 'Textured'}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Ideal Room:</span>{' '}
                    <strong>{product.room_type || 'Living Room / Bedroom'}</strong>
                  </div>
                </div>
              </div>

              {/* Quantity Selector & Action Buttons */}
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <div className="input-group" style={{ width: '130px' }}>
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </button>
                  <input
                    type="text"
                    className="form-control text-center fw-bold"
                    value={quantity}
                    readOnly
                  />
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4 py-2 fw-semibold flex-grow-1"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>

                <button
                  type="button"
                  className="btn btn-dark rounded-pill px-4 py-2 fw-semibold"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>
              </div>

              {/* Module C: Integrated Smart Roll Calculator Box */}
              <div className="calculator-preview-box border rounded-4 p-3 bg-white shadow-sm">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-success rounded-circle p-2">📏</span>
                  <h6 className="fw-bold mb-0">Estimate Rolls Needed For Your Wall</h6>
                </div>
                <p className="text-muted small mb-3">
                  Enter your wall dimensions below to calculate exact rolls needed with pattern waste margin:
                </p>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small text-muted mb-1">Wall Width (Meters)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control form-control-sm"
                      value={wallWidth}
                      onChange={(e) => setWallWidth(Number(e.target.value))}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small text-muted mb-1">Wall Height (Meters)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control form-control-sm"
                      value={wallHeight}
                      onChange={(e) => setWallHeight(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="bg-light p-2 rounded-3 d-flex align-items-center justify-content-between small">
                  <div>
                    <span>You need: </span>
                    <strong className="text-success fs-6">{estimatedRolls} Rolls</strong>
                    <span className="text-muted ms-2">(Est. KSh {estimatedCost.toLocaleString()})</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark rounded-pill"
                    onClick={handleApplyCalculatedRolls}
                  >
                    Apply Quantity
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Wallpapers */}
        {related.length > 0 && (
          <div className="mt-5 pt-5 border-top">
            <h3 className="fw-bold fs-4 mb-4">You May Also Like</h3>
            <div className="row g-4">
              {related.map((item) => (
                <div key={item.id} className="col-6 col-md-3">
                  <div className="card border-0 h-100 shadow-sm rounded-4 overflow-hidden">
                    <Link to={`/product/${item.slug}`}>
                      <img
                        src={item.primary_image}
                        alt={item.name}
                        className="card-img-top"
                        style={{ height: '180px', objectFit: 'cover' }}
                      />
                    </Link>
                    <div className="card-body p-3 d-flex flex-column">
                      <h6 className="fw-bold mb-1">
                        <Link to={`/product/${item.slug}`} className="text-dark text-decoration-none text-truncate d-block">
                          {item.name}
                        </Link>
                      </h6>
                      <span className="fw-bold text-success small mb-2">
                        KSh {Number(item.price).toLocaleString()}
                      </span>
                      <Link
                        to={`/product/${item.slug}`}
                        className="btn btn-sm btn-outline-dark rounded-pill mt-auto"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
