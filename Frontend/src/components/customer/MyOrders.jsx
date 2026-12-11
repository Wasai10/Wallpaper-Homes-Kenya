import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../common/Layout';
import { useAuth } from '../../context/AuthContext';

const MyOrders = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/my-orders', {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
        if (data.orders.length > 0) setSelectedOrder(data.orders[0]);
      } else {
        loadStoredOrders();
      }
    } catch (err) {
      loadStoredOrders();
    } finally {
      setLoading(false);
    }
  };

  const loadStoredOrders = () => {
    try {
      const local = localStorage.getItem('whk_customer_orders');
      if (local) {
        const parsed = JSON.parse(local);
        setOrders(parsed);
        if (parsed.length > 0) setSelectedOrder(parsed[0]);
        return;
      }
    } catch (e) {
      // ignore
    }

    // Default sample order if customer has just started
    const demoOrders = [
      {
        id: 1,
        order_number: 'WHK-892104',
        created_at: new Date().toISOString(),
        customer_name: user?.name || 'Valued Customer',
        customer_phone: '0712 345 678',
        delivery_method: 'delivery',
        county: 'Nairobi',
        delivery_address: 'Kilimani, Argwings Kodhek Rd',
        subtotal: 7200,
        shipping_fee: 0,
        total_amount: 7200,
        payment_method: 'mpesa',
        payment_status: 'paid',
        order_status: 'processing',
        items: [
          {
            id: 101,
            product_name: 'Gold Vein Luxury Marble Wallpaper',
            roll_price: 2400,
            quantity: 3,
            subtotal: 7200,
          },
        ],
      },
    ];
    setOrders(demoOrders);
    setSelectedOrder(demoOrders[0]);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
        return <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-1 rounded-pill">Delivered</span>;
      case 'shipped':
        return <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill">Shipped / In Transit</span>;
      case 'processing':
        return <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-3 py-1 rounded-pill">Processing Rolls</span>;
      case 'cancelled':
        return <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-1 rounded-pill">Cancelled</span>;
      default:
        return <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-3 py-1 rounded-pill">Order Placed</span>;
    }
  };

  const getStepperActiveIndex = (status) => {
    switch (status) {
      case 'delivered': return 4;
      case 'shipped': return 3;
      case 'processing': return 2;
      case 'pending': return 1;
      default: return 1;
    }
  };

  const stepsList = [
    { label: 'Order Placed', desc: 'Received & logged' },
    { label: 'Processing', desc: 'Rolls picked & checked' },
    { label: 'Shipped', desc: 'With courier rider' },
    { label: 'Delivered', desc: 'Fulfilled' },
  ];

  return (
    <Layout>
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item"><Link to="/" className="text-decoration-none text-muted">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/account" className="text-decoration-none text-muted">Account</Link></li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">My Orders</li>
          </ol>
        </nav>

        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold mb-2">
              Step 22: My Orders & Order Tracking
            </span>
            <h1 className="fw-bold fs-2 text-dark mb-1">My Wallpaper Orders</h1>
            <p className="text-muted small mb-0">Track and review all your wallpaper roll purchases in Kenya</p>
          </div>
          <Link to="/shop" className="btn btn-primary rounded-pill px-4 py-2 btn-sm fw-semibold">
            Order More Wallpaper
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
            <p className="text-muted small mt-2">Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="card border-0 bg-light rounded-4 p-5 text-center my-4">
            <h4 className="fw-bold mb-2">No wallpaper orders placed yet</h4>
            <p className="text-muted small mb-4">You have not made any wallpaper orders. Browse our collections and transform your walls.</p>
            <div>
              <Link to="/shop" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                Shop Wallpapers Now
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {/* Orders List */}
            <div className="col-12 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 p-3">
                <h6 className="fw-bold mb-3 px-2">Order History ({orders.length})</h6>
                <div className="list-group list-group-flush gap-2">
                  {orders.map((ord) => {
                    const isSelected = selectedOrder?.order_number === ord.order_number;
                    return (
                      <div
                        key={ord.order_number}
                        role="button"
                        onClick={() => setSelectedOrder(ord)}
                        className={`list-group-item rounded-3 p-3 border transition-all ${
                          isSelected ? 'border-success bg-success-subtle shadow-xs' : 'border-light bg-white'
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong className="text-dark">{ord.order_number}</strong>
                          {getStatusBadge(ord.order_status)}
                        </div>
                        <div className="d-flex justify-content-between align-items-center small text-muted">
                          <span>{new Date(ord.created_at || Date.now()).toLocaleDateString()}</span>
                          <span className="fw-bold text-dark fs-6">KSh {Number(ord.total_amount).toLocaleString()}</span>
                        </div>
                        <div className="mt-2 small text-muted">
                          Fulfilment: {ord.delivery_method === 'pickup' ? '🏬 Store Pickup' : `🚚 Delivery to ${ord.county || 'Nairobi'}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected Order Detailed View & Stepper */}
            <div className="col-12 col-lg-7">
              {selectedOrder ? (
                <div className="card border-0 shadow-sm rounded-4 p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start border-bottom pb-3 mb-4 gap-2">
                    <div>
                      <h4 className="fw-bold mb-1">Order #{selectedOrder.order_number}</h4>
                      <p className="text-muted small mb-0">
                        Placed on {new Date(selectedOrder.created_at || Date.now()).toLocaleString()}
                      </p>
                    </div>
                    <div>{getStatusBadge(selectedOrder.order_status)}</div>
                  </div>

                  {/* Visual Order Progress Stepper (Module I) */}
                  <div className="mb-4 bg-light p-3 rounded-4">
                    <h6 className="fw-bold small mb-3 text-dark">Fulfilment Progress Tracker</h6>
                    <div className="d-flex justify-content-between position-relative">
                      {stepsList.map((st, idx) => {
                        const activeIdx = getStepperActiveIndex(selectedOrder.order_status);
                        const isDone = idx + 1 <= activeIdx;
                        return (
                          <div key={st.label} className="text-center flex-fill position-relative">
                            <div
                              className={`rounded-circle mx-auto mb-1 d-flex align-items-center justify-content-center fw-bold ${
                                isDone ? 'bg-success text-white' : 'bg-white border text-muted'
                              }`}
                              style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}
                            >
                              {isDone ? '✓' : idx + 1}
                            </div>
                            <span className="d-block fw-semibold small text-dark" style={{ fontSize: '0.75rem' }}>
                              {st.label}
                            </span>
                            <small className="text-muted d-none d-md-block" style={{ fontSize: '0.68rem' }}>
                              {st.desc}
                            </small>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Items in this order */}
                  <h6 className="fw-bold mb-3">Ordered Rolls ({selectedOrder.items?.length || 0})</h6>
                  <div className="border rounded-3 p-3 mb-4">
                    {selectedOrder.items?.map((item, idx) => (
                      <div key={idx} className="d-flex justify-content-between align-items-center py-2 border-bottom last-border-0">
                        <div>
                          <p className="fw-semibold mb-0 small text-dark">{item.product_name}</p>
                          <small className="text-muted">
                            {item.quantity} roll{item.quantity > 1 ? 's' : ''} × KSh {Number(item.roll_price).toLocaleString()}
                          </small>
                        </div>
                        <span className="fw-bold small text-dark">
                          KSh {Number(item.subtotal || item.roll_price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}

                    <div className="d-flex justify-content-between small text-muted pt-3">
                      <span>Subtotal</span>
                      <span className="fw-semibold text-dark">KSh {Number(selectedOrder.subtotal).toLocaleString()}</span>
                    </div>
                    <div className="d-flex justify-content-between small text-muted pt-1">
                      <span>Shipping Fee</span>
                      <span className="fw-semibold text-dark">
                        {Number(selectedOrder.shipping_fee) === 0 ? 'FREE' : `KSh ${Number(selectedOrder.shipping_fee).toLocaleString()}`}
                      </span>
                    </div>
                    <hr className="my-2" />
                    <div className="d-flex justify-content-between fw-bold pt-1">
                      <span>Total Amount</span>
                      <span className="text-success fs-5">KSh {Number(selectedOrder.total_amount).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Delivery & Payment Details */}
                  <div className="row g-3 small">
                    <div className="col-12 col-md-6">
                      <div className="p-3 bg-light rounded-3">
                        <strong className="d-block text-dark mb-1">Fulfilment Address</strong>
                        <p className="text-muted mb-0">
                          {selectedOrder.delivery_method === 'pickup'
                            ? 'Store Pickup: Westlands Showroom, Nairobi'
                            : `${selectedOrder.delivery_address || 'Address provided'}, ${selectedOrder.county || 'Nairobi'}`}
                        </p>
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="p-3 bg-light rounded-3">
                        <strong className="d-block text-dark mb-1">Payment Method & Status</strong>
                        <p className="text-muted mb-0">
                          Method: <strong>{selectedOrder.payment_method?.toUpperCase()}</strong> ({selectedOrder.payment_status?.toUpperCase()})
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyOrders;
