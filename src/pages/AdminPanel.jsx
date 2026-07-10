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
  const [modalStep, setModalStep] = useState(1);
  const [showcasePreview, setShowcasePreview] = useState(null);
  const [tryonPreview, setTryonPreview] = useState(null);
  const [copiedShowcase, setCopiedShowcase] = useState(false);
  const [copiedTryon, setCopiedTryon] = useState(false);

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
    setShowcasePreview(null); setTryonPreview(null);
    setModalStep(1);
    setIsModalOpen(true);
  };

  const handleEditClick = (p) => {
    setEditingProductId(p.id);
    setProductForm({ name: p.name, category: p.category, price: p.price, stock: p.stock || 10, description: p.description, tryOnType: p.tryOnType, isNewArrival: p.isNewArrival || false });
    setShowcaseImage(null); setTryonImage(null);
    setShowcasePreview(null); setTryonPreview(null);
    setModalStep(1);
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
                <input type="number" className="form-control" value={settings.goldRate22k || ''} onChange={e => setSettings({...settings, goldRate22k: e.target.value})} />
              </div>
              <div className="col-md-6">
                <label className="form-label">24K Gold Rate</label>
                <input type="number" className="form-control" value={settings.goldRate24k || ''} onChange={e => setSettings({...settings, goldRate24k: e.target.value})} />
              </div>
              <div className="col-12">
                <label className="form-label">Hero Section Marquee Text (Bottom Strip)</label>
                <input type="text" className="form-control" placeholder="e.g. Live Gold Rate: ₹14550/gm - Silver: ₹90/gm" value={settings.marqueeText || ''} onChange={e => setSettings({...settings, marqueeText: e.target.value})} />
                <small className="text-muted mt-1 d-block">This text will scroll infinitely at the bottom of the hero section.</small>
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

      {/* ===== PREMIUM 2-STEP PRODUCT MODAL ===== */}
      {isModalOpen && (() => {
        const bodyPart = productForm.tryOnType === 'rings' ? 'finger' : productForm.tryOnType === 'bangles' ? 'wrist' : productForm.tryOnType === 'necklaces' ? 'neck/collarbone area' : productForm.tryOnType === 'earrings' ? 'ear lobe' : productForm.tryOnType === 'maang_tikka' ? 'forehead center' : 'body';
        let angleInstruction = '';
        switch(productForm.tryOnType) {
          case 'rings': angleInstruction = 'Viewed straight-on from the front (NOT top-down). The ring band should be visible as a horizontal C-curve with the main gemstone facing directly at the camera, exactly as it looks when worn on a finger facing the viewer.'; break;
          case 'bangles': angleInstruction = 'Viewed perfectly from the side edge, NOT top-down. The bangle must look like a flat, horizontal curved line or a very thin horizontal ellipse, exactly as it appears when a wrist is held flat facing the camera.'; break;
          case 'necklaces': angleInstruction = 'Viewed perfectly straight-on from the front, resting in a natural, symmetrical U-shape curve, ready to overlay perfectly on a chest/collarbone.'; break;
          case 'earrings': angleInstruction = 'Viewed perfectly straight-on from the front, hanging vertically downward. Include exactly TWO earrings (a matching pair) in the same image, with one occupying the left half and one occupying the right half, perfectly symmetrical.'; break;
          case 'maang_tikka': angleInstruction = 'Viewed perfectly straight-on from the front, hanging vertically downward. The piece must be positioned at the top center of the image, perfectly symmetrical, ready to overlay on a forehead.'; break;
          default: angleInstruction = 'Viewed straight-on from the front.';
        }

        const showcasePrompt = `[ATTACH RAW MOBILE PHOTO WITH THIS PROMPT] Using the attached raw mobile photo of the "${productForm.name || 'jewelry piece'}", extract the exact design, metal type, and gemstones. Recreate this exact ${productForm.category || 'jewelry'} piece as a professional, high-end luxury product photograph. Place it on a pure white background. Ultra sharp, studio lighting, 8K resolution, no shadows, no reflections, centered composition. Maintain the exact intricate details of the original piece.`;
        const tryonPrompt = `[ATTACH RAW MOBILE PHOTO WITH THIS PROMPT] Using the attached raw mobile photo of the "${productForm.name || 'jewelry piece'}", extract the exact design, metal type, and gemstones. Recreate this exact ${productForm.category || 'jewelry'} piece COMPLETELY ISOLATED. The ${(productForm.tryOnType || 'jewelry').replace('_', ' ')} must be floating in the center. CRITICAL: NO MANNEQUIN, NO NECK, NO BUST, NO STAND, NO BODY PARTS. Just the jewelry itself on a PURE SOLID WHITE BACKGROUND (for easy transparency removal). CRITICAL CAMERA ANGLE: ${angleInstruction} Ultra sharp, no shadow, clean edges, AR virtual try-on ready.`;

        const handleFileChange = (file, type) => {
          if (!file) return;
          const url = URL.createObjectURL(file);
          if (type === 'showcase') { setShowcaseImage(file); setShowcasePreview(url); }
          else { setTryonImage(file); setTryonPreview(url); }
        };

        const copyPrompt = (text, type) => {
          navigator.clipboard.writeText(text);
          if (type === 'showcase') { setCopiedShowcase(true); setTimeout(() => setCopiedShowcase(false), 2000); }
          else { setCopiedTryon(true); setTimeout(() => setCopiedTryon(false), 2000); }
        };

        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div style={{ background: '#fff', width: '100%', maxWidth: '780px', borderRadius: '28px', boxShadow: '0 30px 70px rgba(0,0,0,0.3)', maxHeight: '94vh', overflowY: 'auto', position: 'relative', fontFamily: 'Inter, sans-serif' }}>
              
              {/* ── Header ── */}
              <div style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)', borderRadius: '28px 28px 0 0', padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#dfaa43', fontFamily: 'Playfair Display, serif', fontSize: '1.8rem' }}>{editingProductId ? 'Edit Product' : 'Add New Product'}</h4>
                  <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.5)', fontSize: '1rem' }}>Step {modalStep} of 2 — {modalStep === 1 ? 'Product Details' : 'Images & AI Prompts'}</p>
                </div>
                <button onClick={closeModal} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '38px', height: '38px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>

              {/* ── Step Progress Bar ── */}
              <div style={{ height: '4px', background: '#f0f0f0' }}>
                <div style={{ height: '100%', width: modalStep === 1 ? '50%' : '100%', background: 'linear-gradient(90deg, #dfaa43, #f0c060)', transition: 'width 0.5s ease', borderRadius: '0 4px 4px 0' }} />
              </div>

              <div style={{ padding: '28px 32px 32px' }}>
                <form onSubmit={handleSaveProduct}>

                  {/* ──────────── STEP 1: Details ──────────── */}
                  {modalStep === 1 && (
                    <div style={{ animation: 'fadeSlideIn 0.35s ease' }}>
                      <style>{`@keyframes fadeSlideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }`}</style>
                      <div className="row g-5">
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Product Name</label>
                          <input type="text" className="form-control" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem', transition: 'border 0.2s' }} value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} placeholder="e.g. Royal Kundan Necklace" required />
                        </div>
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Category</label>
                          <select className="form-select" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem' }} value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})} required>
                            <option value="">Select Category</option>
                            {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                        <div className="col-md-4">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Price (₹)</label>
                          <input type="number" step="0.01" className="form-control" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem' }} value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} placeholder="0.00" required />
                        </div>
                        <div className="col-md-4">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Stock</label>
                          <input type="number" className="form-control" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem' }} value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} required />
                        </div>
                        <div className="col-md-4">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Try-On Type</label>
                          <select className="form-select" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem' }} value={productForm.tryOnType} onChange={(e) => setProductForm({...productForm, tryOnType: e.target.value})} required>
                            <option value="">Body Map</option>
                            <option value="bangles">Bangles</option>
                            <option value="rings">Rings</option>
                            <option value="necklaces">Necklaces</option>
                            <option value="earrings">Earrings</option>
                            <option value="maang_tikka">Maang Tikka</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <label style={{ fontWeight: 700, fontSize: '1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' }}>Description</label>
                          <textarea className="form-control" style={{ borderRadius: '12px', padding: '12px 16px', border: '2px solid #e8e8e8', fontSize: '1.1rem', resize: 'none' }} rows="2" value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} placeholder="Brief description of this product..." />
                        </div>
                        <div className="col-12 mt-2">
                          <div
                            onClick={() => setProductForm({...productForm, isNewArrival: !productForm.isNewArrival})}
                            style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 18px', borderRadius: '14px', border: `2px solid ${productForm.isNewArrival ? '#dfaa43' : '#e8e8e8'}`, background: productForm.isNewArrival ? '#fffbf0' : '#fafafa', cursor: 'pointer', transition: 'all 0.25s' }}
                          >
                            <div style={{ width: '22px', height: '22px', borderRadius: '6px', border: `2px solid ${productForm.isNewArrival ? '#dfaa43' : '#ccc'}`, background: productForm.isNewArrival ? '#dfaa43' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.25s', flexShrink: 0 }}>
                              {productForm.isNewArrival && <span style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}>✓</span>}
                            </div>
                            <span style={{ fontWeight: 600, fontSize: '1.05rem', color: productForm.isNewArrival ? '#dfaa43' : '#333' }}>Mark as "New Arrival" — shows golden NEW badge on product card</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px' }}>
                        <button type="button" onClick={closeModal} style={{ background: 'transparent', border: '2px solid #e8e8e8', borderRadius: '50px', padding: '10px 24px', fontWeight: 700, marginRight: '12px', cursor: 'pointer', color: '#666' }}>Cancel</button>
                        <button type="button" onClick={() => setModalStep(2)} style={{ background: 'linear-gradient(135deg, #dfaa43, #f0c060)', border: 'none', borderRadius: '50px', padding: '10px 30px', fontWeight: 700, color: '#1a1a1a', cursor: 'pointer', boxShadow: '0 4px 15px rgba(223,170,67,0.4)' }}>Next: Images & Prompts →</button>
                      </div>
                    </div>
                  )}

                  {/* ──────────── STEP 2: Images & Prompts ──────────── */}
                  {modalStep === 2 && (
                    <div style={{ animation: 'fadeSlideIn 0.35s ease' }}>
                      <div className="row g-4">

                        {/* Showcase Image Card */}
                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${showcasePreview ? '#dfaa43' : '#ddd'}`, borderRadius: '16px', padding: '16px', background: showcasePreview ? '#fffbf0' : '#fafafa', transition: 'all 0.3s', position: 'relative', minHeight: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Showcase Image</p>
                            {showcasePreview
                              ? <img src={showcasePreview} alt="preview" style={{ width: '100%', height: '160px', objectFit: 'contain', borderRadius: '10px', marginBottom: '10px' }} />
                              : <div style={{ fontSize: '3rem', marginBottom: '8px', color: '#ccc' }}>[ ]</div>
                            }
                            <input type="file" accept="image/*" style={{ display: 'none' }} id="showcase-file" onChange={(e) => handleFileChange(e.target.files[0], 'showcase')} required={!editingProductId} />
                            <label htmlFor="showcase-file" style={{ background: '#1a1a1a', color: '#dfaa43', border: 'none', borderRadius: '8px', padding: '9px 20px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'inline-block' }}>{showcasePreview ? 'Change Image' : '+ Choose File'}</label>
                          </div>
                          <div style={{ marginTop: '12px' }}>
                            <button type="button" onClick={() => copyPrompt(showcasePrompt, 'showcase')} style={{ background: copiedShowcase ? '#22c55e' : '#1a1a1a', border: 'none', borderRadius: '8px', padding: '9px 14px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', color: copiedShowcase ? '#1a1a1a' : '#dfaa43', transition: 'background 0.3s, color 0.3s', width: '100%' }}>{copiedShowcase ? 'Copied!' : 'Copy Showcase AI Prompt'}</button>
                          </div>
                        </div>

                        {/* Try-On Image Card */}
                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${tryonPreview ? '#dfaa43' : '#ddd'}`, borderRadius: '16px', padding: '16px', background: tryonPreview ? '#fffbf0' : '#fafafa', transition: 'all 0.3s', position: 'relative', minHeight: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Try-On Transparent PNG</p>
                            {tryonPreview
                              ? <img src={tryonPreview} alt="preview" style={{ width: '100%', height: '160px', objectFit: 'contain', borderRadius: '10px', marginBottom: '10px' }} />
                              : <div style={{ fontSize: '3rem', marginBottom: '8px', color: '#ccc' }}>[ ]</div>
                            }
                            <input type="file" accept="image/*" style={{ display: 'none' }} id="tryon-file" onChange={(e) => handleFileChange(e.target.files[0], 'tryon')} required={!editingProductId} />
                            <label htmlFor="tryon-file" style={{ background: '#1a1a1a', color: '#dfaa43', border: 'none', borderRadius: '8px', padding: '9px 20px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', display: 'inline-block' }}>{tryonPreview ? 'Change Image' : '+ Choose File'}</label>
                          </div>
                          <div style={{ marginTop: '12px' }}>
                            <button type="button" onClick={() => copyPrompt(tryonPrompt, 'tryon')} style={{ background: copiedTryon ? '#22c55e' : '#1a1a1a', border: 'none', borderRadius: '8px', padding: '9px 14px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', color: copiedTryon ? '#1a1a1a' : '#dfaa43', transition: 'background 0.3s, color 0.3s', width: '100%' }}>{copiedTryon ? 'Copied!' : 'Copy Try-On AI Prompt'}</button>
                          </div>
                        </div>

                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #f0f0f0' }}>
                        <button type="button" onClick={() => setModalStep(1)} style={{ background: 'transparent', border: '2px solid #e8e8e8', borderRadius: '50px', padding: '10px 24px', fontWeight: 700, cursor: 'pointer', color: '#666' }}>← Back</button>
                        <button type="submit" disabled={isUploading} style={{ background: isUploading ? '#ccc' : 'linear-gradient(135deg, #dfaa43, #f0c060)', border: 'none', borderRadius: '50px', padding: '12px 40px', fontWeight: 700, fontSize: '1.05rem', color: '#1a1a1a', cursor: isUploading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(223,170,67,0.4)' }}>{isUploading ? 'Saving...' : 'Save Product'}</button>
                      </div>
                    </div>
                  )}

                </form>
              </div>
            </div>
          </div>
        );
      })()}

        </div>
      </div>
      
      {/* Close Content Padding Div */}
      </div>
      
    </div>
  );
}
