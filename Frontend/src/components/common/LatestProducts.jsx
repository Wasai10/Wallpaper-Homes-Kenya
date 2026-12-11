import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, FALLBACK_WALLPAPERS } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const filterOptions = [
  'Textured',
  'Floral',
  'Geometric',
  'Marble',
  'Soft',
  'Business',
];

const LatestProducts = () => {
  const [products, setProducts] = useState(FALLBACK_WALLPAPERS);
  const [activeFilter, setActiveFilter] = useState('');
  const [sortBy, setSortBy] = useState('Recommended');
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  useEffect(() => {
    let isMounted = true;
    api.getProducts().then((data) => {
      if (isMounted && data && data.length > 0) {
        setProducts(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFilterClick = (filter) => {
    setActiveFilter(activeFilter === filter ? '' : filter);
  };

  const displayedProducts = activeFilter
    ? products.filter(
        (p) =>
          p.pattern?.toLowerCase().includes(activeFilter.toLowerCase()) ||
          p.category?.name?.toLowerCase().includes(activeFilter.toLowerCase())
      )
    : products.slice(0, 4);

  return (
    <section className="products-section py-4">
      <div className="container">
        {/* Filter Pills Bar */}
        <div className="filter-pill-bar d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4 py-2">
          {/* Left Filter Buttons */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            {filterOptions.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => handleFilterClick(filter)}
              >
                <span>{filter}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  fill="currentColor"
                  className="bi bi-chevron-down ms-1"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
                  />
                </svg>
              </button>
            ))}

            {/* All Filters Pill */}
            <Link to="/shop" className="filter-pill filter-pill-all text-decoration-none text-dark">
              <span>All Filters</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ms-1"
                viewBox="0 0 24 24"
              >
                <line x1="4" y1="21" x2="4" y2="14"></line>
                <line x1="4" y1="10" x2="4" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12" y2="3"></line>
                <line x1="20" y1="21" x2="20" y2="16"></line>
                <line x1="20" y1="12" x2="20" y2="3"></line>
                <line x1="1" y1="14" x2="7" y2="14"></line>
                <line x1="9" y1="8" x2="15" y2="8"></line>
                <line x1="17" y1="16" x2="23" y2="16"></line>
              </svg>
            </Link>
          </div>

          {/* Right Sort By Dropdown */}
          <div className="dropdown">
            <button
              type="button"
              className="filter-pill filter-pill-sort d-flex align-items-center gap-1"
            >
              <span className="text-muted small">Sort by</span>
              <span className="fw-semibold text-dark">{sortBy}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                fill="currentColor"
                className="bi bi-chevron-down ms-1"
                viewBox="0 0 16 16"
              >
                <path
                  fillRule="evenodd"
                  d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Section Heading */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h2 className="fw-bold section-main-title mb-1">Wallpapers For You!</h2>
            <p className="text-muted small mb-0">Handpicked luxury and textured wallpapers for modern homes</p>
          </div>
          <Link to="/shop" className="fw-semibold text-decoration-none text-success small">
            View All Wallpapers →
          </Link>
        </div>

        {/* Products Grid */}
        <div className="row g-4">
          {displayedProducts.map((product) => {
            const isLiked = isWishlisted(product.id);
            return (
              <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                <div className="shopcart-product-card card border-0 shadow-sm rounded-4 overflow-hidden h-100 d-flex flex-column">
                  {/* Media Box */}
                  <div className="card-media-box position-relative p-0 overflow-hidden" style={{ height: '230px' }}>
                    <button
                      type="button"
                      className={`wishlist-heart-btn ${isLiked ? 'liked' : ''}`}
                      onClick={() => toggleWishlist(product)}
                      aria-label="Add to wishlist"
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
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                    </button>

                    <Link to={`/product/${product.slug}`} className="d-block w-100 h-100">
                      <img
                        src={product.primary_image}
                        alt={product.name}
                        className="w-100 h-100 object-fit-cover product-hero-image"
                        loading="lazy"
                      />
                    </Link>
                  </div>

                  {/* Product Details */}
                  <div className="card-info-box p-3 d-flex flex-column flex-grow-1">
                    <div className="d-flex align-items-start justify-content-between mb-1">
                      <h3 className="product-card-title fw-bold fs-6 mb-0">
                        <Link to={`/product/${product.slug}`} className="text-dark text-decoration-none">
                          {product.name}
                        </Link>
                      </h3>
                    </div>

                    <div className="d-flex align-items-baseline gap-2 mb-1">
                      <span className="fw-bold text-success fs-6">
                        KSh {Number(product.price).toLocaleString()}
                      </span>
                      <small className="text-muted">/ roll</small>
                      {product.sale_price && (
                        <small className="text-muted text-decoration-line-through">
                          KSh {Number(product.sale_price).toLocaleString()}
                        </small>
                      )}
                    </div>

                    <p className="product-card-desc text-muted small mb-2 text-truncate">
                      {product.description}
                    </p>

                    <div className="d-flex align-items-center gap-1 mb-3">
                      <div className="rating-stars text-warning small">
                        ★★★★★
                      </div>
                      <span className="text-muted small">({product.reviews_count || 30})</span>
                    </div>

                    {/* Add to Cart Button */}
                    <div className="mt-auto">
                      <button
                        type="button"
                        className="btn btn-outline-cart rounded-pill w-100 fw-semibold"
                        onClick={() => addToCart(product, 1)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LatestProducts;
