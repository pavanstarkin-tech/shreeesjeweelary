import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { ref, get, set, update } from 'firebase/database';
import { signOut } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, X, Image as ImageIcon, Edit2, Trash2, Package, Users, 
  Settings as SettingsIcon, ShoppingBag, LogOut, FolderPlus, Tag, 
  Search, AlertTriangle, CheckCircle2, XCircle, TrendingUp, Layers, 
  Boxes, RefreshCw, Eye, Sparkles, Copy, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../data/defaultProducts';
import { DEFAULT_TERMS_PRIVACY } from '../data/defaultTerms';
import { DEFAULT_TAX_CONFIG } from '../data/defaultTaxConfig';

export default function AdminPanel() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('dashboard');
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
  const [termsRules, setTermsRules] = useState(DEFAULT_TERMS_PRIVACY);
  const [newRuleText, setNewRuleText] = useState('');
  
  // Tax & Fee Settings State
  const [taxConfig, setTaxConfig] = useState(DEFAULT_TAX_CONFIG);
  const [newTaxName, setNewTaxName] = useState('');
  const [newTaxRate, setNewTaxRate] = useState('');
  const [newTaxType, setNewTaxType] = useState('percent');

  // Filter States for Products
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState('ALL');

  // Category Modal / Form State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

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

  const handleSeedData = async () => {
    try {
      showMsg("Uploading default catalog to Firebase Database...");
      await set(ref(db, 'catalog/data'), JSON.stringify(DEFAULT_PRODUCTS));
      await set(ref(db, 'categories'), DEFAULT_CATEGORIES);
      await set(ref(db, 'settings'), DEFAULT_SETTINGS);
      setProducts(DEFAULT_PRODUCTS);
      setCategories(DEFAULT_CATEGORIES);
      setSettings(DEFAULT_SETTINGS);
      showMsg("Success! Default sample products & settings uploaded to Firebase!");
    } catch (err) {
      showMsg("Error seeding data: " + err.message);
    }
  };

  const fetchData = async () => {
    try {
      // Categories
      const catSnap = await get(ref(db, 'categories'));
      if (catSnap.exists()) {
        const catVal = catSnap.val();
        setCategories(Array.isArray(catVal) ? catVal : Object.values(catVal));
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
      
      // Products
      const prodSnap = await get(ref(db, 'catalog/data'));
      let fetchedProds = [];
      if (prodSnap.exists()) {
        try { fetchedProds = JSON.parse(prodSnap.val()); } catch(e) {}
      }
      if (fetchedProds.length > 0) {
        setProducts(fetchedProds);
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }

      // Orders
      const ordSnap = await get(ref(db, 'orders'));
      if (ordSnap.exists()) setOrders(ordSnap.val());

      // Users
      let fetchedUsers = {};
      try {
        const usrSnap = await get(ref(db, 'users'));
        if (usrSnap.exists() && usrSnap.val()) {
          fetchedUsers = usrSnap.val();
        }
      } catch (uErr) {
        console.warn("Could not fetch users node:", uErr);
      }
      if (currentUser && currentUser.uid) {
        if (!fetchedUsers[currentUser.uid]) {
          const userObj = {
            email: currentUser.email || 'admin@gmail.com',
            role: userRole || 'admin',
            createdAt: new Date().toISOString()
          };
          fetchedUsers[currentUser.uid] = userObj;
          try {
            await set(ref(db, `users/${currentUser.uid}`), userObj);
          } catch(e) {}
        }
      }
      setUsers(fetchedUsers);

      // Settings & Tax Config
      const setSnap = await get(ref(db, 'settings'));
      if (setSnap.exists()) {
        const sVal = setSnap.val();
        setSettings(sVal);
        if (sVal.taxConfig && typeof sVal.taxConfig === 'object') {
          setTaxConfig(sVal.taxConfig);
          try { localStorage.setItem('app_tax_config', JSON.stringify(sVal.taxConfig)); } catch(e){}
        }
      } else {
        setSettings(DEFAULT_SETTINGS);
      }

      // Terms & Privacy Rules
      const termsSnap = await get(ref(db, 'settings/termsAndPrivacy'));
      if (termsSnap.exists()) {
        const val = termsSnap.val();
        let parsed = [];
        try { parsed = typeof val === 'string' ? JSON.parse(val) : val; } catch(e) {}
        if (Array.isArray(parsed) && parsed.length > 0) setTermsRules(parsed);
      }
    } catch (err) {
      console.warn("Firebase fetch warning in AdminPanel, using defaults:", err);
      setProducts(DEFAULT_PRODUCTS);
      setCategories(DEFAULT_CATEGORIES);
      setSettings(DEFAULT_SETTINGS);
      setTermsRules(DEFAULT_TERMS_PRIVACY);
      setTaxConfig(DEFAULT_TAX_CONFIG);
    }
  };

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  // ==========================================
  // CATEGORIES LOGIC
  // ==========================================
  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      showMsg("Category already exists!");
      return;
    }

    const updatedCategories = [...categories, trimmed];
    try {
      await set(ref(db, 'categories'), updatedCategories);
      setCategories(updatedCategories);
      setNewCatName('');
      setIsCatModalOpen(false);
      showMsg(`Category "${trimmed}" added successfully!`);
    } catch (err) {
      showMsg("Error adding category: " + err.message);
    }
  };

  const handleDeleteCategory = async (catToDelete) => {
    if (categories.length <= 1) {
      showMsg("Must keep at least one category.");
      return;
    }
    if (window.confirm(`Delete category "${catToDelete}"?`)) {
      const updatedCategories = categories.filter(c => c !== catToDelete);
      try {
        await set(ref(db, 'categories'), updatedCategories);
        setCategories(updatedCategories);
        showMsg(`Category "${catToDelete}" deleted!`);
      } catch (err) {
        showMsg("Error deleting category.");
      }
    }
  };

  // ==========================================
  // INSTANT STOCK TOGGLE & QUANTITY CONTROLS
  // ==========================================
  const handleToggleStockStatus = async (productId) => {
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct) return;

    const newStock = (parseInt(targetProduct.stock) || 0) > 0 ? 0 : 10;
    const updatedProducts = products.map(p => p.id === productId ? { ...p, stock: newStock } : p);

    // Optimistic UI update for instant feedback
    setProducts(updatedProducts);
    showMsg(`Stock updated for ${targetProduct.name}! (${newStock > 0 ? 'In Stock' : 'Out of Stock'})`);

    try {
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
    } catch (err) {
      console.warn("Firebase background update notice:", err);
    }
  };

  const handleAdjustStockQuantity = async (productId, delta) => {
    const updatedProducts = products.map(p => {
      if (p.id === productId) {
        const currentStock = parseInt(p.stock || 0);
        const nextStock = Math.max(0, currentStock + delta);
        return { ...p, stock: nextStock };
      }
      return p;
    });

    // Optimistic UI update for instant feedback
    setProducts(updatedProducts);

    try {
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
    } catch (err) {
      console.warn("Firebase background update notice:", err);
    }
  };

  // ==========================================
  // PRODUCTS LOGIC (Hostinger Persistent Storage)
  // ==========================================
  const uploadImageToServer = async (file, type = 'showcase') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const uploadEndpoint = (typeof window !== 'undefined' && window.location.hostname.includes('shreesj.com'))
      ? '/api/upload.php'
      : 'https://shreesj.com/api/upload.php';

    const res = await fetch(uploadEndpoint, { method: 'POST', body: formData });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to upload image to server');
    }
    const data = await res.json();
    if (!data.success || !data.url) {
      throw new Error(data.error || 'Invalid server upload response');
    }
    return data.url;
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProductId && (!showcaseImage || !tryonImage)) return showMsg('Select both showcase & try-on images.');
    
    setIsUploading(true);
    showMsg(editingProductId ? 'Updating product...' : 'Saving product...');

    try {
      let showcaseUrl = null, tryonUrl = null;
      if (showcaseImage) showcaseUrl = await uploadImageToServer(showcaseImage, 'showcase');
      if (tryonImage) tryonUrl = await uploadImageToServer(tryonImage, 'tryon');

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
      showMsg(editingProductId ? 'Product updated successfully!' : 'Product added successfully!');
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
    setProductForm({ name: '', category: categories[0] || '', price: '', stock: 10, description: '', tryOnType: '', isNewArrival: false });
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
  // SETTINGS & TERMS LOGIC
  // ==========================================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await set(ref(db, 'settings'), settings);
      await set(ref(db, 'settings/termsAndPrivacy'), JSON.stringify(termsRules));
      showMsg("Settings & Terms & Privacy Rules saved successfully!");
    } catch (err) {
      showMsg("Error saving settings.");
    }
  };

  const handleAddTermsRule = (e) => {
    e.preventDefault();
    const trimmed = newRuleText.trim();
    if (!trimmed) return;
    setTermsRules(prev => [...prev, trimmed]);
    setNewRuleText('');
    showMsg("Terms rule added!");
  };

  const handleDeleteTermsRule = (idx) => {
    setTermsRules(prev => prev.filter((_, i) => i !== idx));
    showMsg("Terms rule deleted!");
  };

  const handleUpdateTermsRule = (idx, val) => {
    setTermsRules(prev => {
      const copy = [...prev];
      copy[idx] = val;
      return copy;
    });
  };

  // ==========================================
  // TAXES & CHARGES LOGIC
  // ==========================================
  const handleSaveTaxConfig = async (e) => {
    if (e) e.preventDefault();
    const cleanConfig = JSON.parse(JSON.stringify(taxConfig));

    // 1. Save to LocalStorage for instant device persistence
    try {
      localStorage.setItem('app_tax_config', JSON.stringify(cleanConfig));
    } catch (lsErr) {}

    // 2. Save directly inside settings object (allowed under existing 'settings' rules)
    const updatedSettings = { ...settings, taxConfig: cleanConfig };
    setSettings(updatedSettings);

    try {
      await set(ref(db, 'settings'), updatedSettings);
    } catch (err) {
      console.warn("Could not save to settings node:", err);
    }

    try {
      await set(ref(db, 'settings/taxConfig'), cleanConfig);
    } catch (rErr) {}

    try {
      await set(ref(db, 'taxConfig'), cleanConfig);
    } catch (rErr) {}

    showMsg("Tax & Charge configuration saved successfully!");
  };

  const handleAddTaxItem = (e) => {
    e.preventDefault();
    if (!newTaxName.trim() || !newTaxRate) return;
    const newItem = {
      id: 'tax_' + Date.now(),
      name: newTaxName.trim(),
      rate: parseFloat(newTaxRate) || 0,
      type: newTaxType
    };
    const updatedTaxes = [...(taxConfig.taxes || []), newItem];
    const updatedConfig = { ...taxConfig, taxes: updatedTaxes };
    setTaxConfig(updatedConfig);
    setNewTaxName('');
    setNewTaxRate('');
    showMsg(`Tax/Charge item "${newItem.name}" added!`);
  };

  const handleDeleteTaxItem = (taxId) => {
    const updatedTaxes = (taxConfig.taxes || []).filter(t => t.id !== taxId);
    setTaxConfig({ ...taxConfig, taxes: updatedTaxes });
    showMsg("Tax/Charge item removed!");
  };

  const handleUpdateTaxItem = (taxId, field, val) => {
    const updatedTaxes = (taxConfig.taxes || []).map(t => {
      if (t.id === taxId) {
        return { ...t, [field]: field === 'rate' ? (parseFloat(val) || 0) : val };
      }
      return t;
    });
    setTaxConfig({ ...taxConfig, taxes: updatedTaxes });
  };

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

  // KPI Statistics Computation
  const totalProducts = products.length;
  const inStockCount = products.filter(p => (parseInt(p.stock) || 0) > 0).length;
  const outOfStockCount = products.filter(p => (parseInt(p.stock) || 0) === 0).length;
  const lowStockCount = products.filter(p => {
    const s = parseInt(p.stock) || 0;
    return s > 0 && s <= 5;
  }).length;
  const totalOrdersCount = Object.keys(orders).length;
  const totalRevenue = Object.values(orders).reduce((sum, ord) => sum + (parseFloat(ord.total) || 0), 0);
  const totalUsersCount = Object.keys(users).length;

  // Filtered Products List
  const filteredProducts = products.filter(p => {
    const matchesSearch = searchQuery === '' || 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCat = selectedCategoryFilter === 'ALL' || p.category === selectedCategoryFilter;
    
    let matchesStock = true;
    const stockVal = parseInt(p.stock) || 0;
    if (stockStatusFilter === 'IN_STOCK') matchesStock = stockVal > 0;
    else if (stockStatusFilter === 'LOW_STOCK') matchesStock = stockVal > 0 && stockVal <= 5;
    else if (stockStatusFilter === 'OUT_OF_STOCK') matchesStock = stockVal === 0;

    return matchesSearch && matchesCat && matchesStock;
  });

  return (
    <div className="container-fluid p-0" style={{ position: 'relative', minHeight: '100vh', backgroundColor: '#f4f5f8' }}>
      <style>{`
        .btn, .admin-sidebar-btn, .stock-toggle-btn, .qty-btn, .badge, .admin-card-hover, .form-control, .form-select, .admin-25-card {
          border-radius: 15px !important;
        }
        .admin-sidebar-btn {
          transition: all 0.2s ease;
          background-color: transparent;
          color: #8a8f99;
          font-size: 1.1rem;
          border-radius: 15px !important;
        }
        .admin-sidebar-btn:hover:not(.active) {
          background-color: #1a1a1a !important;
          color: #cfa85f !important;
        }
        .admin-sidebar-btn.active {
          background-color: #cfa85f !important;
          color: #000 !important;
          font-weight: 700;
        }
        .admin-card-hover { transition: all 0.3s ease; border-radius: 15px !important; overflow: hidden; }
        .admin-card-hover:hover { transform: translateY(-3px); box-shadow: 0 12px 25px rgba(0,0,0,0.07) !important; }
        .form-control, .form-select { border-radius: 15px !important; }
        .form-control:focus, .form-select:focus { border-color: #cfa85f; box-shadow: 0 0 0 0.25rem rgba(207, 168, 95, 0.25); }
        .fab-hover { transition: all 0.3s ease; }
        .fab-hover:hover { transform: scale(1.08) rotate(90deg); }
        .stock-toggle-btn { transition: all 0.2s ease; cursor: pointer; border-radius: 15px !important; }
        .stock-toggle-btn:hover { filter: brightness(0.9); }
        .qty-btn { width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; border-radius: 15px !important; border: 1px solid #000000; background: #000000; color: #ffffff; cursor: pointer; font-weight: 800; font-size: 1.15rem; transition: all 0.2s ease; }
        .qty-btn:hover { background: #cfa85f; border-color: #cfa85f; color: #000000; }
        .badge { border-radius: 15px !important; }
        .admin-25-card { border-radius: 15px !important; }
      `}</style>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, background: 'var(--clr-gold-theme)', color: '#000', padding: '16px 28px', borderRadius: '25px', boxShadow: 'var(--shadow-luxury)', fontWeight: 'bold', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          <CheckCircle2 size={22} /> {message}
        </motion.div>
      )}

      <div className="row g-0 min-vh-100">
        {/* Sidebar Nav */}
        <div className="col-lg-2 col-md-3 p-0" style={{ backgroundColor: '#111111', borderRight: '1px solid #222222', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
          <div className="p-4 text-center" style={{ borderBottom: '1px solid #222222' }}>
            <img src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" alt="Logo" style={{ height: '55px', marginBottom: '12px' }} />
            <h6 className="fw-bold m-0" style={{ color: 'var(--clr-gold-theme)', letterSpacing: '1.5px', textTransform: 'uppercase', fontSize: '0.95rem' }}>Management Portal</h6>
          </div>
          
          <div className="list-group list-group-flush border-0 mt-4 rounded-0 flex-grow-1" style={{ paddingLeft: '20px', paddingRight: '20px' }}>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('dashboard')}
            >
                Dashboard
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'products' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('products')}
            >
                Products ({totalProducts})
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'categories' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('categories')}
            >
                Categories ({categories.length})
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'orders' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('orders')}
            >
                Orders ({totalOrdersCount})
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'users' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('users')}
            >
                Users ({totalUsersCount})
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'taxes' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('taxes')}
            >
                Taxes & Charges
            </button>
            <button 
                className={`list-group-item list-group-item-action px-4 py-3 border-0 mb-3 admin-sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
                style={{ borderRadius: '25px' }}
                onClick={() => setActiveTab('settings')}
            >
                Settings
            </button>
            
            <a 
                href="/"
                className="list-group-item list-group-item-action px-4 py-3 border-0 mt-4 admin-sidebar-btn"
                style={{ borderRadius: '25px' }}
            >
                View Storefront →
            </a>
          </div>

          <div className="p-3" style={{ borderTop: '1px solid #222222' }}>
            <button 
                onClick={handleLogout}
                className="btn w-100 py-2 text-danger fw-bold admin-sidebar-btn"
                style={{ border: '1px solid #333', borderRadius: '25px' }}
            >
                Logout
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="col-lg-10 col-md-9 p-0" style={{ minHeight: '100vh', overflowY: 'auto' }}>
            {/* Header */}
            <header className="d-flex align-items-center justify-content-between px-4 px-md-5 py-4 bg-white" style={{ borderBottom: '1px solid #e5e7eb', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                <div>
                  <h4 className="m-0 fw-bold text-capitalize" style={{ color: '#111', fontFamily: 'var(--font-heading)' }}>
                    {activeTab === 'dashboard' ? 'Overview & Statistics' : activeTab + ' Management'}
                  </h4>
                  <p className="text-muted small m-0">Shree Satyanarayan Jewellers Admin Dashboard</p>
                </div>

                <div className="d-flex align-items-center gap-3">
                    <button onClick={handleSeedData} className="btn btn-sm btn-outline-dark rounded-pill px-3 py-2 fw-bold" style={{ borderColor: '#cfa85f', color: '#8a6214' }}>
                      ⚡ Upload Sample Catalog to Firebase
                    </button>
                    <span className="text-muted small d-none d-md-inline">Logged as <strong className="text-dark">{currentUser?.email || 'Administrator'}</strong></span>
                    <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '42px', height: '42px', background: 'var(--grad-gold)', color: '#000', fontSize: '1.2rem' }}>
                        A
                    </div>
                </div>
            </header>

            {/* Content Padding */}
            <div className="p-4 p-md-5 pb-5 mb-5">
              
              {/* TOP KPI CARDS BANNER (Displayed on Dashboard & Products) */}
              {(activeTab === 'dashboard' || activeTab === 'products') && (
                <div className="row g-4 mb-5">
                  <div className="col-sm-6 col-xl-3">
                    <div className="bg-white p-4 shadow-sm admin-card-hover border-start border-4 border-primary" style={{ borderRadius: '25px' }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-muted fw-semibold small text-uppercase">Total Products</span>
                        <div className="p-2 rounded-circle bg-primary bg-opacity-10 text-primary"><Boxes size={22} /></div>
                      </div>
                      <h3 className="fw-bold m-0">{totalProducts}</h3>
                      <span className="text-muted small">{inStockCount} in stock</span>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="bg-white p-4 shadow-sm admin-card-hover border-start border-4 border-success" style={{ borderRadius: '25px' }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-muted fw-semibold small text-uppercase">In-Stock Rate</span>
                        <div className="p-2 rounded-circle bg-success bg-opacity-10 text-success"><CheckCircle2 size={22} /></div>
                      </div>
                      <h3 className="fw-bold m-0 text-success">{inStockCount} <span className="fs-6 fw-normal text-muted">/ {totalProducts}</span></h3>
                      <span className="text-muted small">{outOfStockCount} items out of stock</span>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="bg-white p-4 shadow-sm admin-card-hover border-start border-4 border-warning" style={{ borderRadius: '25px' }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-muted fw-semibold small text-uppercase">Low Stock Alert</span>
                        <div className="p-2 rounded-circle bg-warning bg-opacity-10 text-warning"><AlertTriangle size={22} /></div>
                      </div>
                      <h3 className="fw-bold m-0 text-warning">{lowStockCount}</h3>
                      <span className="text-muted small">Items with ≤ 5 units</span>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="bg-white p-4 shadow-sm admin-card-hover border-start border-4 border-gold" style={{ borderColor: 'var(--clr-gold-theme)', borderRadius: '25px' }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-muted fw-semibold small text-uppercase">Total Revenue</span>
                        <div className="p-2 rounded-circle text-gold" style={{ backgroundColor: 'rgba(207, 168, 95, 0.15)', color: 'var(--clr-gold-theme)' }}><TrendingUp size={22} /></div>
                      </div>
                      <h3 className="fw-bold m-0">₹{totalRevenue.toFixed(2)}</h3>
                      <span className="text-muted small">{totalOrdersCount} orders placed</span>
                    </div>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">

      {/* -----------------------------
          DASHBOARD OVERVIEW TAB
      ------------------------------ */}
      {activeTab === 'dashboard' && (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
        >
          <div className="row g-5 mb-5">
            <div className="col-lg-7">
              <div className="bg-white p-4 p-md-5 shadow-sm" style={{ borderRadius: '25px' }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="fw-bold m-0">Catalog Summary by Category</h5>
                  <button onClick={() => setActiveTab('categories')} className="btn btn-sm btn-outline-dark px-3 py-2 fw-semibold" style={{ borderRadius: '25px' }}>Manage Categories</button>
                </div>
                <div className="row g-4">
                  {categories.map((cat) => {
                    const catCount = products.filter(p => p.category === cat).length;
                    return (
                      <div key={cat} className="col-md-6">
                        <div className="p-3 bg-light d-flex justify-content-between align-items-center border" style={{ borderRadius: '25px', padding: '16px 24px' }}>
                          <span className="fw-bold text-dark fs-6">{cat}</span>
                          <span className="badge px-3 py-2 fs-6 fw-bold" style={{ background: 'var(--grad-gold)', color: '#000', borderRadius: '25px' }}>{catCount} items</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="bg-white p-4 p-md-5 shadow-sm h-100 d-flex flex-column justify-content-between" style={{ borderRadius: '25px' }}>
                <h5 className="fw-bold mb-4">Quick Admin Controls</h5>
                <div className="d-flex flex-column gap-4 my-auto">
                  <button onClick={openAddModal} className="btn w-100 py-3 fw-bold text-dark d-flex align-items-center justify-content-center gap-2 shadow-sm" style={{ background: 'var(--grad-gold)', borderRadius: '25px', fontSize: '1.05rem' }}>
                    <Plus size={22} /> Add New Jewelry Item
                  </button>
                  <button onClick={() => setIsCatModalOpen(true)} className="btn btn-outline-dark w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm" style={{ borderRadius: '25px', fontSize: '1.05rem' }}>
                    <FolderPlus size={22} /> Create New Category
                  </button>
                  <button onClick={() => setActiveTab('settings')} className="btn btn-light w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 border shadow-sm" style={{ borderRadius: '25px', fontSize: '1.05rem' }}>
                    <SettingsIcon size={22} /> Update Gold Rates & Contact
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* -----------------------------
          PRODUCTS TAB (WITH SEARCH, FILTER & INSTANT STOCK TOGGLE)
      ------------------------------ */}
      {activeTab === 'products' && (
        <motion.div
          key="products"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
        >
          {/* SEARCH & FILTER BAR */}
          <div className="bg-white p-4 shadow-sm mb-4" style={{ borderRadius: '25px' }}>
            <div className="row g-3 align-items-center">
              <div className="col-md-5">
                <div className="position-relative">
                  <Search size={18} className="position-absolute text-muted" style={{ left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 5 }} />
                  <input 
                    type="text" 
                    className="form-control rounded-pill" 
                    style={{ paddingLeft: '48px', height: '46px' }}
                    placeholder="Search product name or category..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-md-3">
                <select 
                  className="form-select rounded-pill"
                  style={{ height: '46px' }}
                  value={selectedCategoryFilter}
                  onChange={e => setSelectedCategoryFilter(e.target.value)}
                >
                  <option value="ALL">All Categories ({categories.length})</option>
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <select 
                  className="form-select rounded-pill"
                  style={{ height: '46px' }}
                  value={stockStatusFilter}
                  onChange={e => setStockStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Stock Statuses</option>
                  <option value="IN_STOCK">In Stock (&gt; 0)</option>
                  <option value="LOW_STOCK">Low Stock (1 - 5)</option>
                  <option value="OUT_OF_STOCK">Out of Stock (0)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {filteredProducts.length === 0 && (
              <div className="col-12 text-center py-5 bg-white rounded-4 shadow-sm text-muted">
                <h5>No products match your filter criteria.</h5>
                <button onClick={() => { setSearchQuery(''); setSelectedCategoryFilter('ALL'); setStockStatusFilter('ALL'); }} className="btn btn-sm btn-outline-dark rounded-pill mt-2">Reset Filters</button>
              </div>
            )}

            {filteredProducts.map((p, index) => {
              const stockVal = parseInt(p.stock) || 0;
              const isInStock = stockVal > 0;
              const isLowStock = stockVal > 0 && stockVal <= 5;

              return (
                <motion.div 
                  key={p.id} 
                  className="col-md-4 col-lg-3"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden admin-card-hover bg-white">
                    <div style={{ position: 'relative', paddingTop: '100%', backgroundColor: '#f8f9fa' }}>
                      <img src={p.images?.showcase} alt={p.name} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      
                      {/* Price Badge (Top Left Corner) */}
                      <span className="badge position-absolute" style={{ top: '14px', left: '14px', borderRadius: '12px', padding: '8px 16px', fontSize: '1.05rem', fontWeight: 'bold', background: '#000000', color: '#dfaa43', border: '1px solid #cfa85f', boxShadow: '0 4px 12px rgba(0,0,0,0.4)', zIndex: 5 }}>
                        ₹{p.price}
                      </span>

                      {/* Edit & Delete Action Buttons */}
                      <div className="position-absolute d-flex gap-2" style={{ top: '12px', right: '12px' }}>
                        <button onClick={() => handleEditClick(p)} className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '34px', height: '34px', padding: 0 }} title="Edit Product"><Edit2 size={16} /></button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-sm btn-danger rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '34px', height: '34px', padding: 0 }} title="Delete Product"><Trash2 size={16} /></button>
                      </div>
                    </div>

                    <div className="card-body p-4 d-flex flex-column" style={{ minHeight: '160px' }}>
                      <div className="mb-3">
                        <h5 className="card-title text-truncate m-0 fw-bold fs-5 text-dark" title={p.name}>{p.name}</h5>
                        <span className="badge bg-light text-muted border mt-2 px-2 py-1">{p.category}</span>
                      </div>

                      {/* INTERACTIVE STOCK AVAILABILITY CONTROLS */}
                      <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
                        {/* Single-Click Stock Status Toggle Badge */}
                        <button 
                          onClick={() => handleToggleStockStatus(p.id)}
                          className={`btn btn-sm rounded-pill fw-bold stock-toggle-btn ${isInStock ? (isLowStock ? 'btn-warning text-dark' : 'btn-success') : 'btn-danger'}`}
                          title="Click to toggle In-Stock / Out-of-Stock"
                        >
                          {isInStock ? (isLowStock ? `Low Stock (${stockVal})` : 'In Stock') : 'Out of Stock'}
                        </button>

                        {/* Interactive +/- Stock Counters */}
                        <div className="d-flex align-items-center gap-1">
                          <button onClick={() => handleAdjustStockQuantity(p.id, -1)} className="qty-btn" title="Decrease Stock">-</button>
                          <span className="fw-bold px-2" style={{ minWidth: '24px', textAlign: 'center' }}>{stockVal}</span>
                          <button onClick={() => handleAdjustStockQuantity(p.id, 1)} className="qty-btn" title="Increase Stock">+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* FAB for Adding New Product */}
          <button 
            onClick={openAddModal}
            className="fab-hover shadow-lg"
            style={{ position: 'fixed', bottom: '40px', right: '40px', width: '65px', height: '65px', borderRadius: '50%', background: 'var(--grad-gold)', color: 'var(--clr-black)', border: 'none', display: 'flex', alignItems: 'center', justify: 'center', cursor: 'pointer', zIndex: 100 }}
            title="Add New Product"
          ><Plus size={32} /></button>
        </motion.div>
      )}

      {/* -----------------------------
          CATEGORIES MANAGEMENT TAB
      ------------------------------ */}
      {activeTab === 'categories' && (
        <motion.div
          key="categories"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="bg-white shadow-sm p-4 p-md-5"
          style={{ borderRadius: '25px' }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="fw-bold m-0">Product Categories</h5>
              <p className="text-muted small m-0">Add, view, and organize product categories across the store</p>
            </div>
            <button onClick={() => setIsCatModalOpen(true)} className="btn py-2 px-4 fw-bold text-dark d-flex align-items-center gap-2" style={{ background: 'var(--grad-gold)', borderRadius: '25px' }}>
              <Plus size={18} /> Add Category
            </button>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Category Name</th>
                  <th>Total Products</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, idx) => {
                  const count = products.filter(p => p.category === cat).length;
                  return (
                    <tr key={idx}>
                      <td><span className="fw-bold text-dark fs-6">{cat}</span></td>
                      <td><span className="badge bg-light text-dark border px-3 py-2 fs-6" style={{ borderRadius: '25px' }}>{count} products</span></td>
                      <td>
                        <button onClick={() => handleDeleteCategory(cat)} className="btn btn-sm btn-outline-danger rounded-circle p-2" title="Delete Category">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
          className="bg-white shadow-sm p-4 p-md-5"
          style={{ borderRadius: '25px' }}
        >
          <h5 className="mb-4 fw-bold">Recent Customer Orders</h5>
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
                    <td><small className="text-muted fw-bold">#{id.slice(-6)}</small></td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>{order.customerEmail}</td>
                    <td><strong className="text-dark">₹{order.total}</strong></td>
                    <td>
                      <span className={`badge bg-${order.status === 'Pending' ? 'warning' : order.status === 'Shipped' ? 'info' : 'success'}`} style={{ borderRadius: '25px' }}>
                        {order.status || 'Paid'}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="form-select form-select-sm" 
                        style={{ borderRadius: '25px' }}
                        value={order.status || 'Paid'} 
                        onChange={(e) => updateOrderStatus(id, e.target.value)}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {Object.keys(orders).length === 0 && <tr><td colSpan="6" className="text-center py-4 text-muted">No orders placed yet.</td></tr>}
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
          className="bg-white shadow-sm p-4 p-md-5"
          style={{ borderRadius: '25px' }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold m-0">Registered Users</h5>
            <button 
              className="btn btn-sm btn-outline-dark rounded-pill fw-bold px-3"
              onClick={fetchData}
            >
              Refresh Users
            </button>
          </div>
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
                {Object.keys(users).length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      No registered users found in database yet. Users will appear here upon registration/login.
                    </td>
                  </tr>
                ) : (
                  Object.entries(users).map(([uid, user]) => (
                    <tr key={uid}>
                      <td><small className="text-muted">{uid}</small></td>
                      <td>{user.email || 'N/A'}</td>
                      <td>
                        <span className={`badge bg-${user.role === 'admin' ? 'danger' : 'secondary'}`} style={{ borderRadius: '25px' }}>
                          {user.role || 'user'}
                        </span>
                      </td>
                      <td>
                        <select 
                          className="form-select form-select-sm" 
                          style={{ borderRadius: '25px' }}
                          value={user.role || 'user'} 
                          onChange={(e) => updateUserRole(uid, e.target.value)}
                          disabled={uid === currentUser?.uid}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* -----------------------------
          TAXES & CHARGES TAB
      ------------------------------ */}
      {activeTab === 'taxes' && (
        <motion.div
          key="taxes"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="bg-white shadow-sm p-4 p-md-5 max-w-3xl"
          style={{ borderRadius: '25px' }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="m-0 fw-bold">Tax, Making Charges & Requested Advance Setup</h5>
              <p className="text-muted small m-0 mt-1">Configure GST %, STMR/Making charges, and required advance payment percentage for checkout.</p>
            </div>
            <button onClick={handleSaveTaxConfig} className="btn fw-bold text-dark px-4 py-2" style={{ background: 'var(--grad-gold)', borderRadius: '15px' }}>
              Save Tax Setup
            </button>
          </div>

          {/* Deposit Payment Percentage Setting */}
          <div className="p-4 rounded-4 mb-4" style={{ background: '#fdfbf7', border: '1px solid rgba(204,164,80,0.3)' }}>
            <h6 className="fw-bold text-gold mb-2" style={{ color: 'var(--clr-gold-theme)' }}>1. Customer Required Advance Payment Percentage</h6>
            <p className="text-muted small mb-3">Set the exact percentage of total order value (including taxes) the customer is required to pay online during checkout:</p>
            
            <div className="row g-3 align-items-center">
              <div className="col-md-5">
                <label className="form-label fw-bold">Required Advance Deposit (%)</label>
                <select 
                  className="form-select fw-bold"
                  style={{ borderRadius: '15px', padding: '10px' }}
                  value={taxConfig.depositPercentage || 30}
                  onChange={e => setTaxConfig({ ...taxConfig, depositPercentage: parseInt(e.target.value) || 100 })}
                >
                  <option value={100}>100% - Full Payment Required</option>
                  <option value={50}>50% - Partial Advance Deposit</option>
                  <option value={40}>40% - Partial Advance Deposit</option>
                  <option value={30}>30% - Partial Advance Deposit</option>
                  <option value={25}>25% - Partial Advance Deposit</option>
                  <option value={20}>20% - Partial Advance Deposit</option>
                </select>
              </div>
              <div className="col-md-7">
                <div className="p-3 bg-white border rounded-3 text-dark small">
                  <strong className="d-block mb-1 text-success">Live Customer Rule:</strong>
                  Customer pays <strong className="text-primary">{taxConfig.depositPercentage || 30}%</strong> at checkout via Razorpay.
                  Remaining <strong>{(100 - (taxConfig.depositPercentage || 30))}%</strong> balance is payable upon delivery or pickup.
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Taxes and Making Charges Key-Value Manager */}
          <h6 className="fw-bold mb-3 text-gold" style={{ color: 'var(--clr-gold-theme)' }}>2. Dynamic Tax & Making Charge Rules (Key-Value List)</h6>
          
          <div className="p-3 bg-light border mb-4" style={{ borderRadius: '15px' }}>
            <form onSubmit={handleAddTaxItem} className="row g-2 mb-3">
              <div className="col-md-5">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Charge Name (e.g. CGST, SGST, Making Charges)"
                  value={newTaxName}
                  onChange={e => setNewTaxName(e.target.value)}
                  style={{ borderRadius: '15px' }}
                  required
                />
              </div>
              <div className="col-md-3">
                <input 
                  type="number" 
                  step="0.01"
                  className="form-control" 
                  placeholder="Rate/Amount"
                  value={newTaxRate}
                  onChange={e => setNewTaxRate(e.target.value)}
                  style={{ borderRadius: '15px' }}
                  required
                />
              </div>
              <div className="col-md-2">
                <select 
                  className="form-select" 
                  value={newTaxType} 
                  onChange={e => setNewTaxType(e.target.value)}
                  style={{ borderRadius: '15px' }}
                >
                  <option value="percent">% (Percentage)</option>
                  <option value="fixed">₹ (Fixed Amt)</option>
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-dark w-100 fw-bold" style={{ borderRadius: '15px' }}>
                  <Plus size={16} /> Add Rule
                </button>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-bordered align-middle bg-white mb-0" style={{ borderRadius: '15px', overflow: 'hidden' }}>
                <thead className="table-dark">
                  <tr>
                    <th>Rule / Charge Name</th>
                    <th>Rate / Value</th>
                    <th>Calculation Type</th>
                    <th style={{ width: '80px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(taxConfig.taxes || []).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input 
                          type="text" 
                          className="form-control form-control-sm border-0 fw-semibold" 
                          value={item.name}
                          onChange={e => handleUpdateTaxItem(item.id, 'name', e.target.value)}
                        />
                      </td>
                      <td>
                        <div className="input-group input-group-sm">
                          <input 
                            type="number" 
                            step="0.01"
                            className="form-control border-0 fw-bold text-primary" 
                            value={item.rate}
                            onChange={e => handleUpdateTaxItem(item.id, 'rate', e.target.value)}
                          />
                          <span className="input-group-text bg-transparent border-0 fw-bold">
                            {item.type === 'percent' ? '%' : '₹'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <select 
                          className="form-select form-select-sm border-0" 
                          value={item.type}
                          onChange={e => handleUpdateTaxItem(item.id, 'type', e.target.value)}
                        >
                          <option value="percent">% Percentage on Subtotal</option>
                          <option value="fixed">Fixed ₹ Amount</option>
                        </select>
                      </td>
                      <td className="text-center">
                        <button 
                          type="button" 
                          onClick={() => handleDeleteTaxItem(item.id)} 
                          className="btn btn-sm btn-outline-danger border-0"
                          title="Delete Charge Rule"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!taxConfig.taxes || taxConfig.taxes.length === 0) && (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">No tax or charge rules added. Add one above.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-12 mt-4">
            <button onClick={handleSaveTaxConfig} className="btn px-5 py-3 fw-bold text-dark w-100" style={{ background: 'var(--grad-gold)', borderRadius: '15px' }}>
              Save Tax & Advance Setup
            </button>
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
          className="bg-white shadow-sm p-4 p-md-5 max-w-3xl"
          style={{ borderRadius: '25px' }}
        >
          <h5 className="mb-4 fw-bold">Global Store Settings</h5>
          <form onSubmit={handleSaveSettings}>
            
            <h6 className="fw-bold mb-3 text-gold" style={{ color: 'var(--clr-gold-theme)' }}>Live Gold Rates (₹ per gram)</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">22K Gold Rate</label>
                <input type="number" className="form-control" style={{ borderRadius: '25px' }} value={settings.goldRate22k || ''} onChange={e => setSettings({...settings, goldRate22k: e.target.value})} />
              </div>
              <div className="col-md-6">
                <label className="form-label">24K Gold Rate</label>
                <input type="number" className="form-control" style={{ borderRadius: '25px' }} value={settings.goldRate24k || ''} onChange={e => setSettings({...settings, goldRate24k: e.target.value})} />
              </div>
              <div className="col-12">
                <label className="form-label">Hero Marquee Ticker Text</label>
                <input type="text" className="form-control" style={{ borderRadius: '25px' }} placeholder="e.g. Live Gold Rate: ₹14550/gm - Silver: ₹90/gm" value={settings.marqueeText || ''} onChange={e => setSettings({...settings, marqueeText: e.target.value})} />
              </div>
            </div>

            <h6 className="fw-bold mb-3 text-gold" style={{ color: 'var(--clr-gold-theme)' }}>Contact Details</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Contact Phone</label>
                <input type="text" className="form-control" style={{ borderRadius: '15px' }} value={settings.contact?.phone || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, phone: e.target.value}})} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Support Email</label>
                <input type="email" className="form-control" style={{ borderRadius: '15px' }} value={settings.contact?.email || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, email: e.target.value}})} />
              </div>
              <div className="col-12">
                <label className="form-label">Store Address</label>
                <textarea className="form-control" style={{ borderRadius: '15px' }} rows="2" value={settings.contact?.address || ''} onChange={e => setSettings({...settings, contact: {...settings.contact, address: e.target.value}})}></textarea>
              </div>
            </div>

            {/* Terms & Conditions & Privacy Policy Rules Manager (JSON Stringified in DB) */}
            <h6 className="fw-bold mb-3 text-gold d-flex align-items-center justify-content-between" style={{ color: 'var(--clr-gold-theme)' }}>
              <span>Terms & Conditions and Privacy Policy Rules ({termsRules.length})</span>
              <span className="badge bg-dark text-warning small fw-normal px-3 py-2" style={{ borderRadius: '15px' }}>Stored as JSON in DB</span>
            </h6>

            <div className="p-3 bg-light border mb-4" style={{ borderRadius: '15px' }}>
              <div className="d-flex gap-2 mb-3">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Type new terms or privacy rule item..."
                  value={newRuleText}
                  onChange={e => setNewRuleText(e.target.value)}
                  style={{ borderRadius: '15px' }}
                />
                <button 
                  type="button" 
                  onClick={handleAddTermsRule} 
                  className="btn btn-dark fw-bold text-nowrap px-4"
                  style={{ borderRadius: '15px' }}
                >
                  <Plus size={16} className="me-1" /> Add Rule
                </button>
              </div>

              <div className="d-flex flex-column gap-2">
                {termsRules.map((rule, idx) => (
                  <div key={idx} className="d-flex align-items-center gap-2 bg-white p-2 border" style={{ borderRadius: '15px' }}>
                    <span className="badge bg-secondary rounded-circle px-2 py-1">{idx + 1}</span>
                    <input 
                      type="text" 
                      className="form-control form-control-sm border-0 bg-transparent fw-semibold text-dark" 
                      value={rule}
                      onChange={e => handleUpdateTermsRule(idx, e.target.value)}
                    />
                    <button 
                      type="button" 
                      onClick={() => handleDeleteTermsRule(idx)} 
                      className="btn btn-sm btn-outline-danger border-0 p-2"
                      title="Delete Rule"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {termsRules.length === 0 && (
                  <p className="text-muted small m-0 text-center py-2">No rules added. Click 'Add Rule' above to create one.</p>
                )}
              </div>
            </div>

            <div className="col-12 mt-4">
              <button type="submit" className="btn px-5 py-3 fw-bold text-dark" style={{ background: 'var(--grad-gold)', borderRadius: '15px' }}>
                Save Settings & Terms Rules
              </button>
            </div>
          </form>
        </motion.div>
      )}

      </AnimatePresence>

      {/* ===== ADD CATEGORY MODAL ===== */}
      {isCatModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '450px', borderRadius: '25px', padding: '28px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold m-0">Add New Category</h5>
              <button onClick={() => setIsCatModalOpen(false)} className="btn btn-sm btn-light rounded-circle">✕</button>
            </div>
            <form onSubmit={handleAddCategory}>
              <div className="mb-4">
                <label className="form-label fw-bold small text-muted text-uppercase">Category Name</label>
                <input 
                  type="text" 
                  className="form-control py-2" 
                  style={{ borderRadius: '25px' }}
                  placeholder="e.g. Diamond Pendants"
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  required 
                  autoFocus
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setIsCatModalOpen(false)} className="btn btn-light px-4" style={{ borderRadius: '25px' }}>Cancel</button>
                <button type="submit" className="btn text-dark fw-bold px-4" style={{ background: 'var(--grad-gold)', borderRadius: '25px' }}>Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== PRODUCT EDIT / ADD MODAL ===== */}
      {isModalOpen && (() => {
        const bodyPart = productForm.tryOnType === 'rings' ? 'finger' : productForm.tryOnType === 'bangles' ? 'wrist' : productForm.tryOnType === 'necklaces' ? 'neck/collarbone area' : productForm.tryOnType === 'earrings' ? 'ear lobe' : productForm.tryOnType === 'maang_tikka' ? 'forehead center' : 'body';
        
        const nameStr = productForm.name || 'Indian Gold Jewelry';
        const categoryStr = productForm.category || 'Jewelry';
        const descStr = productForm.description ? ` (${productForm.description})` : '';

        // Universal Input Lead-in Rule for Pure AR Try-On Assets
        const inputHeader = `No model, just jewellery with transparent background.\n\nInput: The user uploads a raw image of "${nameStr}" (${categoryStr})${descStr}. Generate an isolated 3D product render for AR Virtual Try-On.`;

        // Universal Ground Truth & Strict Negative Constraints Rules Footer
        const universalFooter = `\n\nMandatory Constraints:\n• No model, just jewellery with transparent background\n• Pure transparent background (PNG) or solid pure white (#FFFFFF)\n• ZERO human model, no skin, no face, no neck, no ears, no wrists, no hands, no fingers, no mannequins, no stands\n• 100% exact 1:1 match to uploaded product (identical stones, carvings, proportions, 22K gold color)\n• Symmetrical, perfectly centered, upright orientation ready for AR camera overlay\n• Ultra photorealistic 8K macro sharp studio detail, no watermark`;

        let showcaseDisplay = '';
        let productSpecificBody = '';

        switch(productForm.tryOnType) {
          case 'bangles':
            productSpecificBody = `\n\nProduct: Bangles / Kadas
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: Front-facing eye-level 30-degree isometric view showing the full circular round opening and outer carved rim profile simultaneously
• Placement & Orientation: Centered in frame, balanced horizontal level axis, open hollow center as worn on a wrist
• Details: Exact carvings, motifs, width, thickness, and 22K yellow gold polish`;
            showcaseDisplay = 'displayed gracefully in a pair resting on folded beige silk satin fabric, soft golden reflections.';
            break;
          case 'rings':
            productSpecificBody = `\n\nProduct: Finger Ring
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: 45-degree elevated top-front angle (three-quarter top view) showcasing top stone facets and band depth
• Placement & Orientation: Centered in frame, upright with main gemstone/motif at top center facing camera and circular ring band at bottom
• Details: Exact center gemstone, halo diamonds, prongs, band thickness, and gold luster`;
            showcaseDisplay = 'resting inside a royal blue velvet jewelry box with macro focus on diamond facets, 8K resolution studio photo.';
            break;
          case 'necklaces': {
            const isTemple = (productForm.name + productForm.category + productForm.description).toLowerCase().includes('temple') || (productForm.name + productForm.category).toLowerCase().includes('kundan') || (productForm.name + productForm.category).toLowerCase().includes('haram');
            productSpecificBody = `\n\nProduct: ${isTemple ? 'Temple / Kundan ' : ''}Necklace
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: Straight-on direct front view (0-degree eye-level elevation, flat vertical plane, zero perspective distortion)
• Placement & Orientation: Symmetrical front-facing natural U-shaped wearable curve draped with top chain open wide and center pendant hanging straight down at bottom center
• Details: Exact gemstones, filigree, engraving depth, bead drops, and 22K gold finish`;
            showcaseDisplay = 'elegantly displayed on a luxury dark velvet jewelry bust, studio lighting, golden accents.';
            break;
          }
          case 'earrings':
            productSpecificBody = `\n\nProduct: Pair of Earrings / Jhumkas
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: Flat straight-on 90-degree front elevation view (eye-level, parallel to camera lens, zero tilt)
• Placement & Orientation: Symmetrical pair arranged side-by-side horizontally with equal spacing, studs/hooks at top and jhumka domes/pearl drops dangling vertically straight down
• Details: Exact carvings, pearls, gemstones, dimensions, and bilateral symmetry`;
            showcaseDisplay = 'paired side-by-side on a polished white marble pedestal, soft ambient studio lighting.';
            break;
          case 'maang_tikka':
            productSpecificBody = `\n\nProduct: Maang Tikka (Forehead Ornament)
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: Direct straight-on vertical front view (flat 0-degree elevation, parallel to camera)
• Placement & Orientation: Symmetrical vertical center alignment, top hook at top hanging straight down vertically to center tikka medallion at bottom
• Details: Exact gemstones, pearl drops, floral motif, and delicate chain links`;
            showcaseDisplay = 'laid flat on a dark royal velvet surface with intricate golden background reflections.';
            break;
          default:
            productSpecificBody = `\n\nProduct: Jewelry Piece
• Requirement: No model, just jewellery with transparent background
• Camera Angle & Perspective: Straight-on front view (eye-level elevation, balanced wearable angle)
• Placement & Orientation: Centered in frame in upright front-facing wearable orientation
• Details: Exact stones, carvings, metal color, and proportions matching uploaded image`;
            showcaseDisplay = 'displayed in a high-end luxury jewelry studio setup, 8K photorealistic presentation.';
        }

        const showcasePrompt = `High-end luxury commercial catalog photograph of "${nameStr}" (${categoryStr})${descStr}. The piece is ${showcaseDisplay} Professional studio lighting, 8K resolution, crisp macro sharp focus, shallow depth of field, 3D luxury aesthetic, no watermark.`;

        const tryonPrompt = `${inputHeader}${productSpecificBody}${universalFooter}\n\nPrompt summary: no model just jewellery with transparent background`;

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
            <div style={{ background: '#fff', width: '100%', maxWidth: '820px', borderRadius: '25px', boxShadow: '0 30px 70px rgba(0,0,0,0.3)', maxHeight: '94vh', overflowY: 'auto', position: 'relative', fontFamily: 'Inter, sans-serif' }}>
              
              <div style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)', borderRadius: '25px 25px 0 0', padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#dfaa43', fontFamily: 'Playfair Display, serif', fontSize: '1.8rem' }}>{editingProductId ? 'Edit Product' : 'Add New Product'}</h4>
                  <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.5)', fontSize: '1rem' }}>Step {modalStep} of 2 — {modalStep === 1 ? 'Product Details' : 'Images & AI Prompt Generators'}</p>
                </div>
                <button onClick={closeModal} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '38px', height: '38px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>

              <div style={{ height: '4px', background: '#f0f0f0' }}>
                <div style={{ height: '100%', width: modalStep === 1 ? '50%' : '100%', background: 'linear-gradient(90deg, #dfaa43, #f0c060)', transition: 'width 0.5s ease' }} />
              </div>

              <div style={{ padding: '28px 32px 32px' }}>
                <form onSubmit={handleSaveProduct}>

                  {modalStep === 1 && (
                    <div>
                      <div className="row g-4">
                        <div className="col-md-6">
                          <label className="form-label fw-bold text-muted text-uppercase small">Product Name</label>
                          <input type="text" className="form-control py-2 rounded-3" value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} placeholder="e.g. Royal Kundan Necklace" required />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-bold text-muted text-uppercase small">Category</label>
                          <select className="form-select py-2 rounded-3" value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})} required>
                            <option value="">Select Category</option>
                            {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">Price (₹)</label>
                          <input type="number" step="0.01" className="form-control py-2 rounded-3" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} placeholder="0.00" required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">Stock Quantity</label>
                          <input type="number" className="form-control py-2 rounded-3" value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">Try-On Placement Type</label>
                          <select className="form-select py-2 rounded-3" value={productForm.tryOnType} onChange={(e) => setProductForm({...productForm, tryOnType: e.target.value})} required>
                            <option value="">Select Type</option>
                            <option value="bangles">Bangles (Wrist)</option>
                            <option value="rings">Rings (Finger)</option>
                            <option value="necklaces">Necklaces (Neck & Collarbone)</option>
                            <option value="earrings">Earrings (Ear Lobes)</option>
                            <option value="maang_tikka">Maang Tikka (Forehead Center)</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-bold text-muted text-uppercase small">Description</label>
                          <textarea className="form-control py-2 rounded-3" rows="2" value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} placeholder="Brief description..." />
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px' }}>
                        <button type="button" onClick={closeModal} className="btn btn-light rounded-pill px-4 me-2">Cancel</button>
                        <button type="button" onClick={() => setModalStep(2)} className="btn text-dark fw-bold rounded-pill px-4" style={{ background: 'var(--grad-gold)' }}>Next: Images & AI Prompts →</button>
                      </div>
                    </div>
                  )}

                  {modalStep === 2 && (
                    <div>
                      {/* Dynamic AI Prompts Generator Section */}
                      <div className="p-3 mb-4 rounded-4" style={{ background: '#fdfbf7', border: '1px solid rgba(204,164,80,0.3)' }}>
                        <div className="d-flex align-items-center mb-2">
                          <Sparkles className="me-2 text-warning" size={20} />
                          <h6 className="m-0 fw-bold text-dark">Step 1 Dependent AI Image Prompts</h6>
                        </div>
                        <p className="text-muted small mb-3">
                          Generate AI images tailored for <strong>"{nameStr}"</strong> ({productForm.tryOnType || 'jewelry'} category). Copy the prompt to Midjourney / DALL-E / Imagen.
                        </p>

                        <div className="row g-3">
                          {/* Showcase AI Prompt Box */}
                          <div className="col-md-6">
                            <div className="p-3 bg-white border rounded-3 h-100 d-flex flex-column justify-content-between shadow-sm" style={{ borderRadius: '15px' }}>
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="badge bg-dark text-gold" style={{ borderRadius: '10px' }}>1. Showcase Image Prompt</span>
                                  <button
                                    type="button"
                                    onClick={() => copyPrompt(showcasePrompt, 'showcase')}
                                    className={`btn btn-sm ${copiedShowcase ? 'btn-success' : 'btn-outline-dark'} fw-bold`}
                                    style={{ borderRadius: '15px' }}
                                  >
                                    {copiedShowcase ? <><Check size={14} className="me-1" /> Copied!</> : <><Copy size={14} className="me-1" /> Copy Showcase Prompt</>}
                                  </button>
                                </div>
                                <div className="p-2 bg-light rounded-3 text-dark small font-monospace" style={{ fontSize: '0.8rem', maxHeight: '110px', overflowY: 'auto' }}>
                                  {showcasePrompt}
                                </div>
                              </div>
                              <div className="mt-2 text-muted small" style={{ fontSize: '0.75rem' }}>
                                📌 <em>Rule: High-end luxury studio presentation, 8K macro photorealistic close-up.</em>
                              </div>
                            </div>
                          </div>

                          {/* Try-On Transparent AI Prompt Box */}
                          <div className="col-md-6">
                            <div className="p-3 bg-white border rounded-3 h-100 d-flex flex-column justify-content-between shadow-sm" style={{ borderRadius: '15px' }}>
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="badge bg-dark text-warning" style={{ borderRadius: '10px' }}>2. Try-On Transparent Prompt</span>
                                  <button
                                    type="button"
                                    onClick={() => copyPrompt(tryonPrompt, 'tryon')}
                                    className={`btn btn-sm ${copiedTryon ? 'btn-success' : 'btn-outline-dark'} fw-bold`}
                                    style={{ borderRadius: '15px' }}
                                  >
                                    {copiedTryon ? <><Check size={14} className="me-1" /> Copied!</> : <><Copy size={14} className="me-1" /> Copy Try-On Prompt</>}
                                  </button>
                                </div>
                                <div className="p-2 bg-light rounded-3 text-dark small font-monospace" style={{ fontSize: '0.8rem', maxHeight: '110px', overflowY: 'auto' }}>
                                  {tryonPrompt}
                                </div>
                              </div>
                              <div className="mt-2 text-muted small" style={{ fontSize: '0.75rem' }}>
                                📌 <em>Rule: Isolated transparent 3D asset ONLY (No human models, no mannequins) in perfect AR wear alignment.</em>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Image Upload Area */}
                      <div className="row g-4">
                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${showcasePreview ? '#dfaa43' : '#ddd'}`, borderRadius: '16px', padding: '16px', textAlign: 'center' }}>
                            <p className="fw-bold mb-2">Showcase Image</p>
                            {showcasePreview ? <img src={showcasePreview} alt="preview" style={{ width: '100%', height: '140px', objectFit: 'contain' }} /> : <p className="text-muted">No image selected</p>}
                            <input type="file" accept="image/*" id="showcase-file" style={{ display: 'none' }} onChange={(e) => handleFileChange(e.target.files[0], 'showcase')} required={!editingProductId} />
                            <label htmlFor="showcase-file" className="btn btn-dark btn-sm rounded-pill mt-2">Choose Showcase File</label>
                          </div>
                        </div>

                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${tryonPreview ? '#dfaa43' : '#ddd'}`, borderRadius: '16px', padding: '16px', textAlign: 'center' }}>
                            <p className="fw-bold mb-2">Try-On Transparent Image</p>
                            {tryonPreview ? <img src={tryonPreview} alt="preview" style={{ width: '100%', height: '140px', objectFit: 'contain' }} /> : <p className="text-muted">No image selected</p>}
                            <input type="file" accept="image/*" id="tryon-file" style={{ display: 'none' }} onChange={(e) => handleFileChange(e.target.files[0], 'tryon')} required={!editingProductId} />
                            <label htmlFor="tryon-file" className="btn btn-dark btn-sm rounded-pill mt-2">Choose Try-On File</label>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between mt-4">
                        <button type="button" onClick={() => setModalStep(1)} className="btn btn-light rounded-pill px-4">← Back</button>
                        <button type="submit" disabled={isUploading} className="btn text-dark fw-bold rounded-pill px-5" style={{ background: 'var(--grad-gold)', borderRadius: '15px' }}>
                          {isUploading ? 'Saving...' : 'Save Product'}
                        </button>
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
    </div>
  </div>
);
}
