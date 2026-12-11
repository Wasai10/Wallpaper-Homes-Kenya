import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, FALLBACK_WALLPAPERS } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const FeaturedProducts = () => {
  const [featured, setFeatured] = useState([]);
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  useEffect(() => {
    let isMounted = true;
    api.getFeaturedProducts().then((data) => {
      if (isMounted) {
        setFeatured(data && data.length > 0 ? data.slice(0, 4) : FALLBACK_WALLPAPERS.slice(4, 8));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="featured-section py-5 bg-white">
      <div className="container">
        {/* Section Heading */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h2 className="fw-bold section-main-title mb-1">Trending Deals For You!</h2>
            <p className="text-muted small mb-0">Handpicked luxury and premium wallpapers at special prices</p>
          </div>
          <Link
            to="/shop"
            className="fw-semibold text-decoration-none d-flex align-items-center gap-1"
            style={{ color: '#003d29' }}
          >
            <span>See All</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </Link>
        </div>

        {/* Products Grid */}
        <div className="row g-4">
          {featured.map((product) => {
            const isLiked = isWishlisted(product.id);
            return (
              <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                <div className="shopcart-product-card card border-0 shadow-sm rounded-4 overflow-hidden h-100 d-flex flex-column">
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
                    </div>

                    <p className="product-card-desc text-muted small mb-2 text-truncate">
                      {product.description}
                    </p>

                    <div className="d-flex align-items-center gap-1 mb-3">
                      <div className="rating-stars text-warning small">
                        ★★★★★
                      </div>
                      <span className="text-muted small">({product.reviews_count || 45})</span>
                    </div>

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

export default FeaturedProducts;
