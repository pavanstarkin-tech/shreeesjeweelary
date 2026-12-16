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
import About from './pages/About';
import KnowledgeHub from './pages/KnowledgeHub';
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
                    <Route
                      path="/gold-jewellery"
                      element={
                        <Shop
                          initialCategory="Gold"
                          heading="Gold Jewellery"
                          subheading="22K BIS 916 hallmarked gold rings, necklaces, bangles, earrings, and bridal jewellery in Bargarh."
                          pageTitle="Gold Jewellery in Bargarh | Shree Satyanarayan Jewellers"
                          pageDescription="Explore 22K gold rings, necklaces, bangles, earrings, and bridal jewellery at Shree Satyanarayan Jewellers, Main Road, Bargarh, Odisha."
                        />
                      }
                    />
                    <Route
                      path="/silver-jewellery"
                      element={
                        <Shop
                          initialCategory="Silver"
                          heading="Silver Jewellery"
                          subheading="Silver payal, rings, bracelets, earrings, and traditional silver ornaments."
                          pageTitle="Silver Jewellery in Bargarh | Shree Satyanarayan Jewellers"
                          pageDescription="Discover silver payal, rings, bracelets, earrings, and necklaces at Shree Satyanarayan Jewellers, Main Road, Bargarh, Odisha."
                        />
                      }
                    />
                    <Route
                      path="/traditional-jewellery"
                      element={
                        <Shop
                          initialCategory="Traditional"
                          heading="Traditional Jewellery"
                          subheading="Heritage temple gold, Kundan, Polki, and regional bridal jewellery collections."
                          pageTitle="Traditional & Bridal Jewellery | Shree Satyanarayan Jewellers, Bargarh"
                          pageDescription="Shop traditional temple, Kundan, Polki, and bridal jewellery collections at Shree Satyanarayan Jewellers in Bargarh, Odisha."
                        />
                      }
                    />
                    <Route
                      path="/925-sterling-silver"
                      element={
                        <Shop
                          initialCategory="925 Sterling Silver"
                          heading="925 Sterling Silver"
                          subheading="Dedicated 925 sterling silver collection — verified designs added as stock is curated."
                          pageTitle="925 Sterling Silver Jewellery | Shree Satyanarayan Jewellers, Bargarh"
                          pageDescription="Explore verified 925 sterling silver rings, chains, and gifting pieces at Shree Satyanarayan Jewellers, Bargarh."
                        />
                      }
                    />
                    <Route path="/about" element={<About />} />
                    <Route path="/knowledge-hub" element={<KnowledgeHub />} />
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
