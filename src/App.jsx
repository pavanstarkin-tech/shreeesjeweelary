import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { SettingsProvider } from './contexts/SettingsContext';
import AdminRoute from './components/AdminRoute';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import TryOn from './pages/TryOn';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Compare from './pages/Compare';
import Wishlist from './pages/Wishlist';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import AdminLogin from './pages/AdminLogin';
import Account from './pages/Account';
import Product from './pages/Product';
import NotFound from './pages/NotFound';

function App() {
  const routerBasename =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/shreeesjeweelary')
      ? '/shreeesjeweelary'
      : '/';

  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <Router basename={routerBasename}>
            <Routes>
              {/* Dedicated Admin Login Route (No Storefront Header/Footer) */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Admin Routes - Uses AdminLayout (No Main Header/Footer) */}
              <Route path="/admin/*" element={
                <AdminRoute>
                  <AdminLayout>
                    <Routes>
                      <Route path="/" element={<AdminPanel />} />
                    </Routes>
                  </AdminLayout>
                </AdminRoute>
              } />

              {/* Standard User Routes - Uses Default Layout */}
              <Route path="*" element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/try-on" element={<TryOn />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/contact" element={<Contact />} />
                    
                    {/* Auth Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    
                    <Route path="/account" element={<Account />} />
                    <Route path="/product" element={<Product />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Layout>
              } />
            </Routes>
          </Router>
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;
