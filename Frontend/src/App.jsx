import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Shop from './components/common/Shop';
import ProductDetail from './components/common/ProductDetail';
import Cart from './components/common/Cart';
import Checkout from './components/common/Checkout';
import Visualizer from './pages/Visualizer';
import Calculator from './pages/Calculator';
import Layout from './components/common/Layout';
import StoreLocation from './components/common/StoreLocation';

// Customer Auth & Account Components (Steps 17, 22, 23)
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Account from './components/customer/Account';
import MyOrders from './components/customer/MyOrders';

// Admin Components (Steps 4 - 11, 20, 21 in roadmap)
import AdminLogin from './components/admin/AdminLogin';
import Dashboard from './components/admin/Dashboard';
import CategoryManager from './components/admin/CategoryManager';
import BrandManager from './components/admin/BrandManager';
import ProductManager from './components/admin/ProductManager';
import ProductForm from './components/admin/ProductForm';
import OrderManager from './components/admin/OrderManager';
import OrderDetail from './components/admin/OrderDetail';

// Context Providers
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Protected Route Guard for Admin Panel
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Routes>
              {/* Customer Storefront Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/products" element={<Shop />} />
              <Route path="/floral" element={<Shop initialCategory="floral" />} />
              <Route path="/textured" element={<Shop initialCategory="textured" />} />
              <Route path="/marble" element={<Shop initialCategory="luxury-marble" />} />
              <Route path="/soft" element={<Shop initialCategory="soft" />} />
              <Route path="/victorian" element={<Shop initialCategory="victorian" />} />
              <Route path="/patterned" element={<Shop initialCategory="textured" />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/visualizer" element={<Visualizer />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/quotation" element={<Calculator />} />
              <Route path="/location" element={<Layout><StoreLocation /></Layout>} />
              <Route path="/contact" element={<Layout><StoreLocation /></Layout>} />

              {/* Step 17: Customer Authentication */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Steps 22 & 23: Customer Account & Orders */}
              <Route path="/account" element={<Account />} />
              <Route path="/my-orders" element={<MyOrders />} />

              {/* Step 4: Admin Authentication */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Steps 5 - 11, 20, 21: Protected Admin Suite */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Dashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <Dashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <AdminRoute>
                    <CategoryManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/brands"
                element={
                  <AdminRoute>
                    <BrandManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <AdminRoute>
                    <ProductManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products/create"
                element={
                  <AdminRoute>
                    <ProductForm />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products/edit/:id"
                element={
                  <AdminRoute>
                    <ProductForm />
                  </AdminRoute>
                }
              />
              {/* Steps 20 & 21: Admin Orders Management */}
              <Route
                path="/admin/orders"
                element={
                  <AdminRoute>
                    <OrderManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/orders/:id"
                element={
                  <AdminRoute>
                    <OrderDetail />
                  </AdminRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
