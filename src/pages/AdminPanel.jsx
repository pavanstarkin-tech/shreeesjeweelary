import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { ref, get, set, update } from 'firebase/database';
import { signOut } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { Plus, X, Image as ImageIcon, Edit2, Trash2, Package, Users, Settings as SettingsIcon, ShoppingBag, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPanel() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('products');
  const [message, setMessage] = useState('');

  // Global Data States
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState({});
  const [users, setUsers] = useState({});
  const [settings, setSettings] = useState({
    goldRate22k: '', goldRate24k: '',
    contact: { phone: '', email: '', address: '' },
    whatsapp: { enabled: false, number: '' }
  });

  // Modal State for Products
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', category: '', price: '', stock: 10, description: '', tryOnType: '', isNewArrival: false
  });
  const [showcaseImage, setShowcaseImage] = useState(null);
  const [tryonImage, setTryonImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // Categories
    const catSnap = await get(ref(db, 'categories'));
    if (catSnap.exists()) setCategories(Object.values(catSnap.val()));
    
    // Products
    const prodSnap = await get(ref(db, 'catalog/data'));
    if (prodSnap.exists()) {
      try { setProducts(JSON.parse(prodSnap.val())); } catch(e) {}
    }

    // Orders
    const ordSnap = await get(ref(db, 'orders'));
    if (ordSnap.exists()) setOrders(ordSnap.val());

    // Users
    const usrSnap = await get(ref(db, 'users'));
    if (usrSnap.exists()) setUsers(usrSnap.val());

    // Settings
    const setSnap = await get(ref(db, 'settings'));
    if (setSnap.exists()) setSettings(setSnap.val());
  };

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  // ==========================================
  // PRODUCTS LOGIC
  // ==========================================
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ml_default');
    formData.append('cloud_name', 'dgfs0gggy');
    const res = await fetch('https://api.cloudinary.com/v1_1/dgfs0gggy/image/upload', { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Failed to upload image');
    const data = await res.json();
    return data.secure_url;
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProductId && (!showcaseImage || !tryonImage)) return showMsg('Select both images.');
    
    setIsUploading(true);
    showMsg(editingProductId ? 'Updating product...' : 'Saving product...');

    try {
      let showcaseUrl = null, tryonUrl = null;
      if (showcaseImage) showcaseUrl = await uploadToCloudinary(showcaseImage);
      if (tryonImage) tryonUrl = await uploadToCloudinary(tryonImage);

      let updatedProducts;
      if (editingProductId) {
        updatedProducts = products.map(p => p.id === editingProductId ? {
          ...p, ...productForm, price: parseFloat(productForm.price), stock: parseInt(productForm.stock),
          images: { showcase: showcaseUrl || p.images.showcase, tryon: tryonUrl || p.images.tryon }
        } : p);
      } else {
        const newProduct = {
          id: Date.now().toString(),
          ...productForm, price: parseFloat(productForm.price), stock: parseInt(productForm.stock),
          images: { showcase: showcaseUrl, tryon: tryonUrl },
          createdAt: new Date().toISOString()
        };
        updatedProducts = [...products, newProduct];
      }

      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
      setProducts(updatedProducts);
      showMsg(editingProductId ? 'Product updated!' : 'Product added!');
      closeModal();
    } catch (err) {
      showMsg('Error: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Delete this product?")) {
      const updatedProducts = products.filter(p => p.id !== id);
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
      setProducts(updatedProducts);
      showMsg('Product deleted!');
    }
  };

  const openAddModal = () => {
    setEditingProductId(null);
    setProductForm({ name: '', category: '', price: '', stock: 10, description: '', tryOnType: '', isNewArrival: false });
    setShowcaseImage(null); setTryonImage(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (p) => {
    setEditingProductId(p.id);
    setProductForm({ name: p.name, category: p.category, price: p.price, stock: p.stock || 10, description: p.description, tryOnType: p.tryOnType, isNewArrival: p.isNewArrival || false });
    setShowcaseImage(null); setTryonImage(null);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  // ==========================================
  // SETTINGS LOGIC
  // ==========================================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await set(ref(db, 'settings'), settings);
      showMsg("Settings saved successfully! (Refresh to see changes)");
    } catch (err) {
      showMsg("Error saving settings.");
    }
  };

  // ==========================================
  // ORDERS & USERS LOGIC
  // ==========================================
  const updateOrderStatus = async (orderId, status) => {
    try {
      await update(ref(db, `orders/${orderId}`), { status });
      setOrders(prev => ({ ...prev, [orderId]: { ...prev[orderId], status } }));
      showMsg("Order status updated!");
    } catch (err) {
      showMsg("Error updating status.");
    }
  };

  const updateUserRole = async (uid, role) => {
    try {
      await update(ref(db, `users/${uid}`), { role });
      setUsers(prev => ({ ...prev, [uid]: { ...prev[uid], role } }));
      showMsg("User role updated!");
    } catch (err) {
      showMsg("Error updating role.");
    }
  };

  const handleLogout = async () => {
    try {
        await signOut(auth);
        navigate('/');
    } catch (error) {
        console.error("Error logging out", error);
    }
  };


  return (
    <div className="container-fluid p-0" style={{ position: 'relative', minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <style>{`
        .admin-sidebar-btn {
          transition: all 0.2s ease;
          background-color: transparent;
          color: #8a8f99;
        }
        .admin-sidebar-btn:hover:not(.active) {
          background-color: #1a1a1a !important;
          color: #cfa85f !important;
        }
        .admin-sidebar-btn.active {
          background-color: #cfa85f !important;
          color: #000 !important;
          font-weight: 600;
        }
        .admin-card-hover { transition: all 0.3s ease; }
        .admin-card-hover:hover { transform: translateY(-4px); box-shadow: 0 15px 30px rgba(0,0,0,0.08) !important; }
        .form-control:focus, .form-select:focus { border-color: #cfa85f; box-shadow: 0 0 0 0.25rem rgba(207, 168, 95, 0.25); }
        .fab-hover { transition: all 0.3s ease; }
        .fab-hover:hover { transform: scale(1.1) rotate(90deg); }
      `}</style>

      {message && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, background: 'var(--clr-gold-theme)', color: '#000', padding: '15px 25px', borderRadius: '8px', boxShadow: 'var(--shadow-luxury)', fontWeight: 'bold' }}>
          {message}
        </div>
      )}

      <div className="row g-0 min-vh-100">
        {/* Sidebar Nav */}
        <div className="col-lg-2 col-md-3 p-0" style={{ backgroundColor: '#131313', borderRight: '1px solid #2a2a2a', zIndex: 10 }}>
          <div className="p-4 text-center" style={{ borderBottom: '1px solid #2a2a2a' }}>
            <img src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" alt="Logo" style={{ height: '60px', marginBottom: '15px' }} />
            <h6 className="fw-bold m-0" style={{ color: 'var(--clr-gold-theme)', letterSpacing: '1px', textTransform: 'uppercase' }}>Admin Portal</h6>
          </div>
          
          <div className="list-group list-group-flush border-0 mt-3 rounded-0" style={{ paddingLeft: '30px' }}>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 d-flex gap-3 align-items-center rounded-0 admin-sidebar-btn ${activeTab === 'products' ? 'active' : ''}`}
                onClick={() => setActiveTab('products')}
            >
                Products
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 d-flex gap-3 align-items-center rounded-0 admin-sidebar-btn ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
            >
                Orders
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 d-flex gap-3 align-items-center rounded-0 admin-sidebar-btn ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
            >
                Users
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 d-flex gap-3 align-items-center rounded-0 admin-sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
            >
                Settings
            </button>
            
            <a 
                href="/"
                className="list-group-item list-group-item-action px-4 py-3 border-0 d-flex gap-3 align-items-center rounded-0 mt-2 admin-sidebar-btn"
            >
                View Storefront
            </a>
          </div>

          <div className="mt-auto p-4" style={{ position: 'absolute', bottom: 0, width: '100%', borderTop: '1px solid #2a2a2a' }}>
            <button 
                onClick={handleLogout}
                className="btn w-100 d-flex gap-2 align-items-center justify-content-center admin-sidebar-btn"
                style={{ border: '1px solid #2a2a2a', padding: '10px' }}
            >
                <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="col-lg-10 col-md-9 p-0" style={{ minHeight: '100vh', overflowY: 'auto' }}>
            {/* Header */}
            <header className="d-flex align-items-center justify-content-between px-5 py-4 bg-white" style={{ borderBottom: '1px solid #e9ecef', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <h4 className="m-0 fw-bold" style={{ color: '#111', fontFamily: 'var(--font-heading)' }}>System Administration</h4>
                <div className="d-flex align-items-center gap-3">
                    <span className="text-muted small">Logged in as <strong className="text-dark">{currentUser?.email || 'Administrator'}</strong></span>
                    <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px', background: 'var(--grad-gold)', color: '#000' }}>
                        A
                    </div>
                </div>
            </header>

            {/* Content Padding */}
            <div className="p-4 p-md-5 pb-5 mb-5">
              <AnimatePresence mode="wait">
      {/* -----------------------------
          PRODUCTS TAB
      ------------------------------ */}
      {activeTab === 'products' && (
        <motion.div
          key="products"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
        >
          <div className="row g-4">
            {products.length === 0 && <div className="col-12 text-center py-5 text-muted">No products found.</div>}
            {products.map((p, index) => (
              <motion.div 
                key={p.id} 
                className="col-md-4 col-lg-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden admin-card-hover">
                  <div style={{ position: 'relative', paddingTop: '100%', backgroundColor: '#f8f9fa' }}>
                    <img src={p.images?.showcase} alt={p.name} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span className="badge bg-dark position-absolute" style={{ top: '10px', left: '10px', borderRadius: '12px', padding: '6px 12px' }}>₹{p.price}</span>
                    <div className="position-absolute d-flex gap-2" style={{ top: '10px', right: '10px' }}>
                      <button onClick={() => handleEditClick(p)} className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', padding: 0 }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-sm btn-danger rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', padding: 0 }}><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <h5 className="card-title text-truncate mb-1">{p.name}</h5>
                    <p className="card-text text-muted small mb-2">Stock: {p.stock || 0} | {p.category}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* FAB */}
          <button 
            onClick={openAddModal}
            className="fab-hover"
            style={{ position: 'fixed', bottom: '40px', right: '40px', width: '65px', height: '65px', borderRadius: '50%', background: 'var(--grad-gold)', color: 'var(--clr-black)', border: 'none', boxShadow: '0 10px 30px rgba(204, 164, 80, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 100 }}
          ><Plus size={32} /></button>
        </motion.div>
      )}

      {/* -----------------------------
          ORDERS TAB
      ------------------------------ */}
      {activeTab === 'orders' && (
        <motion.div
          key="orders"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-4 shadow-sm p-4 admin-card-hover"
        >
          <h5 className="mb-4 fw-bold">Recent Orders</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Customer Email</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(orders).reverse().map(([id, order]) => (
                  <tr key={id}>
                    <td><small className="text-muted">#{id.slice(-6)}</small></td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>{order.customerEmail}</td>
                    <td>₹{order.total}</td>
                    <td>
                      <span className={`badge bg-${order.status === 'Pending' ? 'warning' : order.status === 'Shipped' ? 'info' : 'success'}`}>
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="form-select form-select-sm" 
                        value={order.status || 'Pending'} 
                        onChange={(e) => updateOrderStatus(id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {Object.keys(orders).length === 0 && <tr><td colSpan="6" className="text-center py-4">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* -----------------------------
          USERS TAB
      ------------------------------ */}
      {activeTab === 'users' && (
        <motion.div
          key="users"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-4 shadow-sm p-4 admin-card-hover"
        >
          <h5 className="mb-4 fw-bold">Registered Users</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>User ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(users).map(([uid, user]) => (
                  <tr key={uid}>
                    <td><small className="text-muted">{uid}</small></td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge bg-${user.role === 'admin' ? 'danger' : 'secondary'}`}>
                        {user.role || 'user'}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="form-select form-select-sm" 
                        value={user.role || 'user'} 
                        onChange={(e) => updateUserRole(uid, e.target.value)}
                        disabled={uid === currentUser?.uid} // prevent removing own admin
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* -----------------------------
          SETTINGS TAB
      ------------------------------ */}
      {activeTab === 'settings' && (
        <motion.div
          key="settings"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-4 shadow-sm p-4 p-md-5 max-w-3xl admin-card-hover"
        >
          <h5 className="mb-4 fw-bold">Global Store Settings</h5>
          <form onSubmit={handleSaveSettings}>
            
            <h6 className="fw-bold mb-3 text-gold">Live Gold Rates (₹ per gram)</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">22K Gold Rate</label>
                <input type="number" className="form-control" value={settings.goldRate22k} onChange={e => setSettings({...settings, goldRate22k: e.target.value})} />
              </div>
              <div className="col-md-6">
                <label className="form-label">24K Gold Rate</label>
                <input type="number" className="form-control" value={settings.goldRate24k} onChange={e => setSettings({...settings, goldRate24k: e.target.value})} />
              </div>
            </div>

            <h6 className="fw-bold mb-3 text-gold">Footer Contact Details</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Contact Phone</label>
                <input type="text" className="form-control" value={settings.contact?.phone || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, phone: e.target.value}})} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Support Email</label>
                <input type="email" className="form-control" value={settings.contact?.email || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, email: e.target.value}})} />
              </div>
              <div className="col-12">
                <label className="form-label">Store Address</label>
                <textarea className="form-control" rows="2" value={settings.contact?.address || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, address: e.target.value}})}></textarea>
              </div>
            </div>

            <h6 className="fw-bold mb-3 text-gold">WhatsApp Floating Button</h6>
            <div className="row g-3 mb-4 align-items-center">
              <div className="col-md-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={settings.whatsapp?.enabled || false} onChange={e => setSettings({...settings, whatsapp: {...settings.whatsapp, enabled: e.target.checked}})} />
                  <label className="form-check-label fw-bold">Enable WhatsApp FAB</label>
                </div>
              </div>
              <div className="col-md-8">
                <label className="form-label">WhatsApp Number (with country code, no +)</label>
                <input type="text" className="form-control" placeholder="919876543210" value={settings.whatsapp?.number || ''} onChange={e => setSettings({...settings, whatsapp: {...settings.whatsapp, number: e.target.value}})} />
              </div>
            </div>

              <div className="col-12 mt-5">
                <button type="submit" className="btn px-5 py-3 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)', transition: 'transform 0.2s' }} onMouseOver={e=>e.currentTarget.style.transform='translateY(-2px)'} onMouseOut={e=>e.currentTarget.style.transform='translateY(0)'}>
                  Save All Settings
                </button>
              </div>
          </form>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Modal for Products (Unchanged essentially) */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'var(--clr-white)', width: '100%', maxWidth: '700px', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <h4 className="m-0 font-weight-bold">{editingProductId ? 'Edit Product' : 'Add New Product'}</h4>
              <button onClick={closeModal} className="btn btn-light rounded-circle p-2"><X size={20} /></button>
            </div>
            <div className="p-4 p-md-5">
              <form onSubmit={handleSaveProduct}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Product Name</label>
                    <input type="text" className="form-control p-3 border rounded-3 shadow-sm" value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Category</label>
                    <select className="form-select p-3 border rounded-3 shadow-sm" value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})} required>
                      <option value="">Select Category</option>
                      {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Price (₹)</label>
                    <input type="number" step="0.01" className="form-control p-3 border rounded-3 shadow-sm" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Stock Quantity</label>
                    <input type="number" className="form-control p-3 border rounded-3 shadow-sm" value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold">Try-On Mapping Type</label>
                    <select className="form-select p-3 border rounded-3 shadow-sm" value={productForm.tryOnType} onChange={(e) => setProductForm({...productForm, tryOnType: e.target.value})} required>
                      <option value="">Select Body Mapping</option><option value="bangles">Bangles</option><option value="rings">Rings</option><option value="necklaces">Necklaces</option><option value="earrings">Earrings</option><option value="maang_tikka">Maang Tikka</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold">Description</label>
                    <textarea className="form-control p-3 border rounded-3 shadow-sm" rows="2" value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})}></textarea>
                  </div>
                  <div className="col-12 mt-3 mb-4">
                    <div className="form-check p-0 d-flex align-items-center bg-light p-3 rounded-3 border shadow-sm" style={{ cursor: 'pointer' }} onClick={() => setProductForm({...productForm, isNewArrival: !productForm.isNewArrival})}>
                      <input className="form-check-input m-0" type="checkbox" style={{ cursor: 'pointer', transform: 'scale(1.5)', marginLeft: '10px', marginRight: '15px' }} checked={productForm.isNewArrival} onChange={(e) => { e.stopPropagation(); setProductForm({...productForm, isNewArrival: e.target.checked}); }} />
                      <label className="form-check-label fw-bold m-0 text-dark" style={{ cursor: 'pointer' }}>Mark as "New Arrival"</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-4 bg-light rounded-4 border text-center h-100">
                      <ImageIcon size={32} className="text-muted mb-2" />
                      <h6 className="fw-bold">Showcase Image</h6>
                      <input type="file" className="form-control form-control-sm" accept="image/*" onChange={(e) => setShowcaseImage(e.target.files[0])} required={!editingProductId} />
                      {/* Showcase Prompt Copy Button */}
                      <button
                        type="button"
                        className="btn btn-sm mt-3 w-100 fw-bold"
                        style={{ background: '#1a1a1a', color: '#dfaa43', borderRadius: '8px', fontSize: '0.78rem' }}
                        onClick={() => {
                          const name = productForm.name || 'jewelry piece';
                          const cat = productForm.category || 'jewelry';
                          const prompt = `Professional product photography of a ${cat} called "${name}". Isolated on a pure white background. High-end luxury jewelry store photo. Ultra sharp, studio lighting, 8K resolution, no shadows, no reflections, centered composition. The jewelry should be the sole subject, clean minimal aesthetic.`;
                          navigator.clipboard.writeText(prompt);
                          showMsg('📋 Showcase prompt copied!');
                        }}
                      >📋 Copy Showcase Image Prompt</button>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-4 bg-light rounded-4 border text-center h-100">
                      <ImageIcon size={32} className="text-muted mb-2" />
                      <h6 className="fw-bold">Try-On Transparent PNG</h6>
                      <input type="file" className="form-control form-control-sm" accept="image/*" onChange={(e) => setTryonImage(e.target.files[0])} required={!editingProductId} />
                      {/* Try-On Prompt Copy Button */}
                      <button
                        type="button"
                        className="btn btn-sm mt-3 w-100 fw-bold"
                        style={{ background: '#1a1a1a', color: '#dfaa43', borderRadius: '8px', fontSize: '0.78rem' }}
                        onClick={() => {
                          const name = productForm.name || 'jewelry piece';
                          const cat = productForm.category || 'jewelry';
                          const tryOnType = productForm.tryOnType || 'jewelry';
                          const bodyPart = tryOnType === 'rings' ? 'finger' : tryOnType === 'bangles' ? 'wrist' : tryOnType === 'necklaces' ? 'neck/collarbone area' : tryOnType === 'earrings' ? 'ear lobe' : tryOnType === 'maang_tikka' ? 'forehead center' : 'body';
                          const prompt = `Isolated ${cat} called "${name}" on transparent background (PNG). The ${tryOnType.replace('_', ' ')} jewelry is centered and positioned as it would appear worn on a ${bodyPart}. Pure transparent background, no model, no shadow, no reflection. High-resolution render, clean edges, ready for AR virtual try-on overlay.`;
                          navigator.clipboard.writeText(prompt);
                          showMsg('📋 Try-On prompt copied!');
                        }}
                      >📋 Copy Try-On Image Prompt</button>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-top text-end">
                  <button type="button" className="btn btn-light px-4 py-2 me-2 rounded-pill fw-bold" onClick={closeModal} disabled={isUploading}>Cancel</button>
                  <button type="submit" className="btn px-5 py-2 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)' }} disabled={isUploading}>{isUploading ? 'Saving...' : 'Save Product'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

        </div>
      </div>
      
      {/* Close Content Padding Div */}
      </div>
      
    </div>
  );
}
