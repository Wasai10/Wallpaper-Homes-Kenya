import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from './Layout';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const Shop = ({ initialCategory }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || initialCategory || '';
  const searchParam = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState('popular');
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Keep state in sync with URL params
  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const filterParams = {};
    if (selectedCategory) filterParams.category = selectedCategory;
    if (searchParam) filterParams.search = searchParam;
    if (sortBy) filterParams.sort = sortBy;

    api.getProducts(filterParams).then((fetchedProducts) => {
      if (isMounted) {
        setProducts(fetchedProducts || []);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, searchParam, sortBy]);

  const handleCategoryChange = (slug) => {
    const nextCat = selectedCategory === slug ? '' : slug;
    setSelectedCategory(nextCat);
    if (nextCat) {
      setSearchParams({ category: nextCat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <Layout>
      <div className="container py-4">
        {/* Breadcrumb Navigation */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">
              Shop Wallpapers
            </li>
            {searchParam && (
              <li className="breadcrumb-item text-muted">
                Search: "{searchParam}"
              </li>
            )}
          </ol>
        </nav>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="fw-bold fs-2 mb-1">Wallpaper Catalogue</h1>
            <p className="text-muted small mb-0">
              Showing {products.length} premium designs • Standard Kenyan rolls (0.53m × 10.05m)
            </p>
          </div>

          {/* Sort By Dropdown */}
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted small">Sort By:</span>
            <select
              className="form-select form-select-sm rounded-pill"
              style={{ width: '180px' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Designs</option>
            </select>
          </div>
        </div>

        <div className="row g-4">
          {/* FULL-WIDTH PRODUCTS GRID */}
          <div className="col-12">
            {loading ? (
              <div className="py-5 text-center">
                <div className="spinner-border text-success" role="status">
                  <span className="visually-hidden">Loading Wallpapers...</span>
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="card border-0 bg-light rounded-4 text-center py-5">
                <div className="card-body">
                  <h5 className="fw-bold mb-2">No wallpapers match your criteria</h5>
                  <p className="text-muted mb-3">Try clearing search filters or choosing another category from Shop Wallpapers.</p>
                  <button
                    type="button"
                    className="btn btn-outline-dark rounded-pill px-4"
                    onClick={() => {
                      setSelectedCategory('');
                      setSearchParams({});
                    }}
                  >
                    View All Wallpapers
                  </button>
                </div>
              </div>
            ) : (
              <div className="row g-4 pb-5">
                {products.map((product) => {
                  const isLiked = isWishlisted(product.id);
                  return (
                    <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={product.id}>
                      <div className="shopcart-product-card card border-0 shadow-sm rounded-4 overflow-hidden h-100 d-flex flex-column">
                        {/* Media Box */}
                        <div className="card-media-box position-relative p-0 overflow-hidden" style={{ height: '220px' }}>
                          <button
                            type="button"
                            className={`wishlist-heart-btn ${isLiked ? 'liked' : ''}`}
                            onClick={() => toggleWishlist(product)}
                            aria-label="Wishlist"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              fill={isLiked ? '#ef4444' : 'none'}
                              stroke={isLiked ? '#ef4444' : '#4b5563'}
                              strokeWidth="2"
                              viewBox="0 0 24 24"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </button>

                          <Link to={`/product/${product.slug}`} className="d-block w-100 h-100">
                            <img
                              src={product.primary_image}
                              alt={product.name}
                              className="w-100 h-100 object-fit-cover product-hero-image"
                            />
                          </Link>
                        </div>

                        {/* Card Info */}
                        <div className="card-body p-3 d-flex flex-column flex-grow-1">
                          <div className="mb-1">
                            <span className="badge bg-light text-muted small border mb-1">
                              {product.category?.name || 'Wallpaper'}
                            </span>
                          </div>

                          <h6 className="fw-bold mb-1">
                            <Link to={`/product/${product.slug}`} className="text-dark text-decoration-none text-truncate d-block">
                              {product.name}
                            </Link>
                          </h6>

                          <div className="d-flex align-items-baseline gap-2 mb-2">
                            <span className="fw-bold text-success fs-5">
                              KSh {Number(product.price).toLocaleString()}
                            </span>
                            {product.sale_price && (
                              <span className="text-muted small text-decoration-line-through">
                                KSh {Number(product.sale_price).toLocaleString()}
                              </span>
                            )}
                          </div>

                          <div className="text-muted small mb-3">
                            Coverage: ~{product.coverage_area || 5.33} m² / roll
                          </div>

                          <div className="mt-auto d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm rounded-pill flex-grow-1 fw-semibold"
                              onClick={() => addToCart(product, 1)}
                            >
                              Add to Cart
                            </button>
                            <Link
                              to={`/product/${product.slug}`}
                              className="btn btn-outline-dark btn-sm rounded-pill px-3"
                              title="View Details"
                            >
                              View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
