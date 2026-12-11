import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { useCart } from '../../context/CartContext';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, subtotal, totalItems } = useCart();
  const navigate = useNavigate();

  const shippingFee = subtotal >= 5000 || subtotal === 0 ? 0 : 350;
  const estimatedTotal = subtotal + shippingFee;

  return (
    <Layout>
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/shop" className="text-decoration-none text-muted">Shop</Link>
            </li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">
              Shopping Cart
            </li>
          </ol>
        </nav>

        <h1 className="fw-bold fs-2 text-dark mb-4">Your Shopping Cart ({totalItems} rolls)</h1>

        {cartItems.length === 0 ? (
          <div className="card border-0 bg-light rounded-4 text-center py-5 my-4">
            <div className="card-body">
              <div className="mb-3 fs-1">🛒</div>
              <h4 className="fw-bold mb-2">Your cart is currently empty</h4>
              <p className="text-muted mb-4">
                Explore our premium collection of textured, floral, and luxury marble wallpapers.
              </p>
              <Link to="/shop" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                Explore Wallpapers
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {/* Left: Cart Items Table */}
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-3">
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4 py-3">Wallpaper Design</th>
                          <th className="py-3">Price / Roll</th>
                          <th className="py-3 text-center">Rolls</th>
                          <th className="py-3 text-end">Subtotal</th>
                          <th className="pe-4 py-3 text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartItems.map(({ product, quantity }) => {
                          const itemTotal = Number(product.price) * quantity;
                          return (
                            <tr key={product.id}>
                              {/* Product Info */}
                              <td className="ps-4 py-3">
                                <div className="d-flex align-items-center gap-3">
                                  <img
                                    src={product.primary_image}
                                    alt={product.name}
                                    className="rounded-3"
                                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                  />
                                  <div>
                                    <h6 className="fw-bold mb-0">
                                      <Link to={`/product/${product.slug}`} className="text-dark text-decoration-none">
                                        {product.name}
                                      </Link>
                                    </h6>
                                    <span className="text-muted small">
                                      {product.category?.name || 'Wallpaper'} • {product.pattern || 'Standard'}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Price */}
                              <td className="py-3 fw-semibold">
                                KSh {Number(product.price).toLocaleString()}
                              </td>

                              {/* Quantity Selector */}
                              <td className="py-3 text-center">
                                <div className="input-group input-group-sm mx-auto" style={{ width: '100px' }}>
                                  <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={() => updateQuantity(product.id, quantity - 1)}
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
                                    onClick={() => updateQuantity(product.id, quantity + 1)}
                                  >
                                    +
                                  </button>
                                </div>
                              </td>

                              {/* Item Subtotal */}
                              <td className="py-3 text-end fw-bold">
                                KSh {itemTotal.toLocaleString()}
                              </td>

                              {/* Remove Button */}
                              <td className="pe-4 py-3 text-end">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger border-0 rounded-circle"
                                  onClick={() => removeFromCart(product.id)}
                                  title="Remove item"
                                >
                                  ✕
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Cart Footer Actions */}
              <div className="d-flex justify-content-between align-items-center pt-2">
                <Link to="/shop" className="btn btn-outline-dark rounded-pill fw-medium small">
                  ← Continue Shopping
                </Link>
                <button
                  type="button"
                  className="btn btn-link text-danger text-decoration-none small"
                  onClick={clearCart}
                >
                  Clear Shopping Cart
                </button>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '90px' }}>
                <h5 className="fw-bold mb-4">Order Summary</h5>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Total Wallpaper Rolls:</span>
                  <span className="fw-semibold">{totalItems} rolls</span>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Subtotal:</span>
                  <span className="fw-semibold">KSh {subtotal.toLocaleString()}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Shipping (Kenya):</span>
                  <span className="fw-semibold">
                    {shippingFee === 0 ? (
                      <span className="text-success">FREE (Orders &gt; KSh 5,000)</span>
                    ) : (
                      `KSh ${shippingFee.toLocaleString()}`
                    )}
                  </span>
                </div>

                <hr className="my-3" />

                <div className="d-flex justify-content-between align-items-baseline mb-4">
                  <span className="fs-5 fw-bold">Estimated Total:</span>
                  <span className="fs-4 fw-bold text-success">
                    KSh {estimatedTotal.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-primary rounded-pill w-100 py-3 fw-bold mb-3"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout
                </button>

                <div className="text-center text-muted small">
                  <div className="d-flex align-items-center justify-content-center gap-2 mb-1">
                    <span>🔒</span>
                    <span>100% Secure Checkout via M-Pesa & Cards</span>
                  </div>
                  <span>In-store pickup available at Nairobi shop</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Cart;
