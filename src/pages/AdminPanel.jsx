import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { ref, get, set, update } from 'firebase/database';
import { signOut } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import {
  Plus, X, Image as ImageIcon, Edit2, Trash2, Package, Users,
  Settings as SettingsIcon, ShoppingBag, LogOut, FolderPlus, Tag,
  Search, AlertTriangle, CheckCircle2, TrendingUp, Layers,
  Boxes, RefreshCw, Sparkles, Copy, Check, LayoutDashboard,
  Percent, ExternalLink, Menu, Grid, List, MessageCircle,
  IndianRupee, ArrowUpRight, Shield, Clock, Gem
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../data/defaultProducts';
import { DEFAULT_TERMS_PRIVACY } from '../data/defaultTerms';
import { DEFAULT_TAX_CONFIG } from '../data/defaultTaxConfig';

export default function AdminPanel() {
  const { currentUser, userRole } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [message, setMessage] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productViewMode, setProductViewMode] = useState('grid'); // 'grid' | 'table'
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Global Data States
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState({});
  const [users, setUsers] = useState({});
  const [settings, setSettings] = useState({
    goldRate22k: '', goldRate24k: '',
    contact: { phone: '', email: '', address: '' },
    whatsapp: { enabled: true, number: '' }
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

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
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
        try { fetchedProds = JSON.parse(prodSnap.val()); } catch (e) {}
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
        console.warn('Could not fetch users node:', uErr);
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
          } catch (e) {}
        }
      }
      setUsers(fetchedUsers);

      // Settings & Tax Config
      const setSnap = await get(ref(db, 'settings'));
      if (setSnap.exists()) {
        const sVal = setSnap.val();
        setSettings({
          ...DEFAULT_SETTINGS,
          ...sVal,
          contact: { ...DEFAULT_SETTINGS.contact, ...(sVal.contact || {}) },
          whatsapp: { ...DEFAULT_SETTINGS.whatsapp, ...(sVal.whatsapp || {}) }
        });
        if (sVal.taxConfig && typeof sVal.taxConfig === 'object') {
          setTaxConfig(sVal.taxConfig);
          try { localStorage.setItem('app_tax_config', JSON.stringify(sVal.taxConfig)); } catch (e) {}
        }
      } else {
        setSettings(DEFAULT_SETTINGS);
      }

      // Terms & Privacy Rules
      const termsSnap = await get(ref(db, 'settings/termsAndPrivacy'));
      if (termsSnap.exists()) {
        const val = termsSnap.val();
        let parsed = [];
        try { parsed = typeof val === 'string' ? JSON.parse(val) : val; } catch (e) {}
        if (Array.isArray(parsed) && parsed.length > 0) setTermsRules(parsed);
      }
    } catch (err) {
      console.warn('Firebase fetch warning in AdminPanel, using defaults:', err);
      setProducts(DEFAULT_PRODUCTS);
      setCategories(DEFAULT_CATEGORIES);
      setSettings(DEFAULT_SETTINGS);
      setTermsRules(DEFAULT_TERMS_PRIVACY);
      setTaxConfig(DEFAULT_TAX_CONFIG);
    }
  };

  // ==========================================
  // CATEGORIES LOGIC
  // ==========================================
  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      showMsg('Category already exists!');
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
      showMsg('Error adding category: ' + err.message);
    }
  };

  const handleDeleteCategory = async (catToDelete) => {
    if (categories.length <= 1) {
      showMsg('Must keep at least one category.');
      return;
    }
    if (window.confirm(`Delete category "${catToDelete}"?`)) {
      const updatedCategories = categories.filter(c => c !== catToDelete);
      try {
        await set(ref(db, 'categories'), updatedCategories);
        setCategories(updatedCategories);
        showMsg(`Category "${catToDelete}" deleted!`);
      } catch (err) {
        showMsg('Error deleting category.');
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

    setProducts(updatedProducts);
    showMsg(`Stock updated for ${targetProduct.name} (${newStock > 0 ? 'In Stock' : 'Out of Stock'})`);

    try {
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
    } catch (err) {
      console.warn('Firebase background update notice:', err);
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

    setProducts(updatedProducts);
    try {
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
    } catch (err) {
      console.warn('Firebase background update notice:', err);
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
    if (window.confirm('Delete this product?')) {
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
    setShowcasePreview(p.images?.showcase || null);
    setTryonPreview(p.images?.tryon || null);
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
      showMsg('Settings & Terms & Privacy Rules saved successfully!');
    } catch (err) {
      showMsg('Error saving settings.');
    }
  };

  const handleAddTermsRule = (e) => {
    e.preventDefault();
    const trimmed = newRuleText.trim();
    if (!trimmed) return;
    setTermsRules(prev => [...prev, trimmed]);
    setNewRuleText('');
    showMsg('Terms rule added!');
  };

  const handleDeleteTermsRule = (idx) => {
    setTermsRules(prev => prev.filter((_, i) => i !== idx));
    showMsg('Terms rule deleted!');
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

    try {
      localStorage.setItem('app_tax_config', JSON.stringify(cleanConfig));
    } catch (lsErr) {}

    const updatedSettings = { ...settings, taxConfig: cleanConfig };
    setSettings(updatedSettings);

    try { await set(ref(db, 'settings'), updatedSettings); } catch (err) {}
    try { await set(ref(db, 'settings/taxConfig'), cleanConfig); } catch (rErr) {}
    try { await set(ref(db, 'taxConfig'), cleanConfig); } catch (rErr) {}

    showMsg('Tax & Charge configuration saved successfully!');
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
    setTaxConfig({ ...taxConfig, taxes: updatedTaxes });
    setNewTaxName('');
    setNewTaxRate('');
    showMsg(`Tax/Charge item "${newItem.name}" added!`);
  };

  const handleDeleteTaxItem = (taxId) => {
    const updatedTaxes = (taxConfig.taxes || []).filter(t => t.id !== taxId);
    setTaxConfig({ ...taxConfig, taxes: updatedTaxes });
    showMsg('Tax/Charge item removed!');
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
      showMsg('Order status updated!');
    } catch (err) {
      showMsg('Error updating status.');
    }
  };

  const updateUserRole = async (uid, role) => {
    try {
      await update(ref(db, `users/${uid}`), { role });
      setUsers(prev => ({ ...prev, [uid]: { ...prev[uid], role } }));
      showMsg('User role updated!');
    } catch (err) {
      showMsg('Error updating role.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/admin/login');
    } catch (error) {
      console.error('Error logging out', error);
    }
  };

  // ==========================================
  // KPI & ANALYTICS COMPUTATION
  // ==========================================
  const totalProducts = products.length;
  const totalStockUnits = products.reduce((sum, p) => sum + (parseInt(p.stock) || 0), 0);
  const inStockCount = products.filter(p => (parseInt(p.stock) || 0) > 0).length;
  const outOfStockCount = products.filter(p => (parseInt(p.stock) || 0) === 0).length;
  const lowStockProducts = products.filter(p => {
    const s = parseInt(p.stock) || 0;
    return s <= 5;
  });
  const lowStockCount = products.filter(p => {
    const s = parseInt(p.stock) || 0;
    return s > 0 && s <= 5;
  }).length;
  const inStockPercent = totalProducts > 0 ? Math.round((inStockCount / totalProducts) * 100) : 0;

  const ordersEntries = useMemo(() => Object.entries(orders).reverse(), [orders]);
  const totalOrdersCount = ordersEntries.length;
  const totalRevenue = Object.values(orders).reduce((sum, ord) => sum + (parseFloat(ord.total) || 0), 0);
  const avgOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
  const totalUsersCount = Object.keys(users).length;

  const filteredProducts = products.filter(p => {
    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedCategoryFilter === 'ALL' || p.category === selectedCategoryFilter;

    let matchesStock = true;
    const stockVal = parseInt(p.stock) || 0;
    if (stockStatusFilter === 'IN_STOCK') matchesStock = stockVal > 0;
    else if (stockStatusFilter === 'LOW_STOCK') matchesStock = stockVal > 0 && stockVal <= 5;
    else if (stockStatusFilter === 'OUT_OF_STOCK') matchesStock = stockVal === 0;

    return matchesSearch && matchesCat && matchesStock;
  });

  const filteredOrders = ordersEntries.filter(([, ord]) => {
    if (orderStatusFilter === 'ALL') return true;
    return (ord.status || 'Paid') === orderStatusFilter;
  });

  const navGroups = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
      ]
    },
    {
      label: 'Catalog & Sales',
      items: [
        { id: 'products', label: 'Products', icon: Gem, badge: totalProducts },
        { id: 'categories', label: 'Categories', icon: Layers, badge: categories.length },
        { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: totalOrdersCount },
        { id: 'users', label: 'Customers', icon: Users, badge: totalUsersCount }
      ]
    },
    {
      label: 'Configuration',
      items: [
        { id: 'taxes', label: 'Taxes & Advance', icon: Percent },
        { id: 'settings', label: 'Store Settings', icon: SettingsIcon }
      ]
    }
  ];

  const tabMeta = {
    dashboard: { title: 'Executive Overview', subtitle: 'Live inventory health, catalog distribution, and store activity.' },
    products: { title: 'Jewellery Catalog', subtitle: 'Manage designs, AR try-on assets, pricing, and live stock availability.' },
    categories: { title: 'Collections & Categories', subtitle: 'Organize storefront collections and jewellery groupings.' },
    orders: { title: 'Customer Orders', subtitle: 'Track payments, fulfilment statuses, and customer purchases.' },
    users: { title: 'Customers & Access', subtitle: 'View registered accounts and manage administrator permissions.' },
    taxes: { title: 'Taxes, Charges & Advance', subtitle: 'Configure GST, making charges, and Razorpay advance deposit rules.' },
    settings: { title: 'Store & Gold Rate Settings', subtitle: 'Live 22K/24K rates, WhatsApp concierge, contact info, and policies.' }
  };

  const formatINR = (val) => {
    const num = Number(val) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  };

  const getTryOnBadgeLabel = (type) => {
    const map = {
      necklaces: 'Necklace AR',
      bangles: 'Bangle AR',
      earrings: 'Earrings AR',
      rings: 'Ring AR',
      maang_tikka: 'Maang Tikka AR'
    };
    return map[type] || 'AR Ready';
  };

  const getOrderStatusClass = (status) => {
    switch (status) {
      case 'Pending': return 'adm-pill-amber';
      case 'Processing': return 'adm-pill-blue';
      case 'Shipped': return 'adm-pill-purple';
      case 'Delivered': return 'adm-pill-emerald';
      default: return 'adm-pill-emerald';
    }
  };

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="adm-shell">
      <style>{`
        .adm-shell {
          display: flex;
          min-height: 100vh;
          background: #f6f4ef;
          color: #181614;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          position: relative;
        }

        /* Sidebar */
        .adm-sidebar {
          width: 272px;
          flex-shrink: 0;
          background: linear-gradient(180deg, #131210 0%, #0b0a09 100%);
          border-right: 1px solid rgba(207, 168, 95, 0.14);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          z-index: 1040;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .adm-brand {
          padding: 24px 22px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .adm-brand-logo {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(207, 168, 95, 0.12);
          border: 1px solid rgba(207, 168, 95, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
          flex-shrink: 0;
        }
        .adm-brand-logo img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .adm-brand-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.15;
          margin: 0;
        }
        .adm-brand-sub {
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #cfa85f;
          font-weight: 600;
          margin-top: 3px;
          display: block;
        }

        .adm-nav-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 18px 14px;
        }
        .adm-nav-scroll::-webkit-scrollbar { width: 4px; }
        .adm-nav-scroll::-webkit-scrollbar-thumb { background: rgba(207,168,95,0.25); border-radius: 4px; }

        .adm-nav-group-label {
          font-size: 10.5px;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          color: rgba(255, 255, 255, 0.35);
          font-weight: 700;
          padding: 0 12px;
          margin: 16px 0 8px;
        }
        .adm-nav-group-label:first-child { margin-top: 2px; }

        .adm-nav-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 11px 14px;
          margin-bottom: 4px;
          border-radius: 12px;
          border: 1px solid transparent;
          background: transparent;
          color: rgba(255, 255, 255, 0.66);
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .adm-nav-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #f3e0b5;
        }
        .adm-nav-btn.active {
          background: linear-gradient(135deg, #e2ba6a 0%, #cfa85f 60%, #b58939 100%);
          color: #11100e;
          font-weight: 700;
          box-shadow: 0 8px 20px rgba(207, 168, 95, 0.25);
        }
        .adm-nav-badge {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.09);
          color: rgba(255, 255, 255, 0.78);
        }
        .adm-nav-btn.active .adm-nav-badge {
          background: rgba(17, 16, 14, 0.16);
          color: #11100e;
        }

        .adm-sidebar-footer {
          padding: 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .adm-storefront-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(207, 168, 95, 0.1);
          border: 1px solid rgba(207, 168, 95, 0.25);
          color: #e5c47c;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .adm-storefront-link:hover {
          background: rgba(207, 168, 95, 0.2);
          color: #f6dc9f;
        }
        .adm-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.22);
          color: #f87171;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .adm-logout-btn:hover {
          background: rgba(239, 68, 68, 0.18);
          color: #fca5a5;
        }

        /* Main Area */
        .adm-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        /* Top Header */
        .adm-topbar {
          position: sticky;
          top: 0;
          z-index: 1020;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid #e9e4da;
          padding: 16px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .adm-page-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.55rem;
          font-weight: 700;
          color: #161412;
          margin: 0;
          line-height: 1.2;
        }
        .adm-page-sub {
          font-size: 12.5px;
          color: #78716c;
          margin: 2px 0 0;
        }

        .adm-gold-ticker-pill {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 7px 14px;
          border-radius: 30px;
          background: #fbf7ee;
          border: 1px solid rgba(207, 168, 95, 0.45);
          font-size: 12px;
          font-weight: 600;
          color: #6b4e16;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .adm-gold-ticker-pill:hover {
          background: #f5ebd4;
          border-color: #cfa85f;
        }
        .adm-gold-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #cfa85f;
          box-shadow: 0 0 8px rgba(207, 168, 95, 0.8);
        }

        /* Buttons */
        .adm-btn-gold {
          background: linear-gradient(135deg, #e5bf70 0%, #cfa85f 55%, #b38635 100%);
          color: #11100e;
          border: none;
          border-radius: 12px;
          padding: 10px 18px;
          font-size: 13.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(207, 168, 95, 0.28);
          transition: all 0.2s ease;
        }
        .adm-btn-gold:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(207, 168, 95, 0.4);
          color: #11100e;
        }
        .adm-btn-outline {
          background: #ffffff;
          color: #292524;
          border: 1px solid #dfd9ce;
          border-radius: 12px;
          padding: 9px 16px;
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .adm-btn-outline:hover {
          border-color: #cfa85f;
          background: #fdfaf3;
          color: #11100e;
        }
        .adm-btn-dark {
          background: #181614;
          color: #ffffff;
          border: none;
          border-radius: 12px;
          padding: 9px 16px;
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .adm-btn-dark:hover {
          background: #2c2824;
        }

        /* Content Container */
        .adm-content {
          padding: 28px 32px 64px;
          max-width: 1480px;
          width: 100%;
          margin: 0 auto;
        }

        /* Cards */
        .adm-card {
          background: #ffffff;
          border: 1px solid #eae5dc;
          border-radius: 20px;
          box-shadow: 0 2px 12px rgba(24, 22, 20, 0.03);
        }
        .adm-kpi-card {
          background: #ffffff;
          border: 1px solid #eae5dc;
          border-radius: 20px;
          padding: 22px;
          height: 100%;
          position: relative;
          overflow: hidden;
          transition: all 0.25s ease;
          box-shadow: 0 2px 12px rgba(24, 22, 20, 0.03);
        }
        .adm-kpi-card:hover {
          transform: translateY(-3px);
          border-color: rgba(207, 168, 95, 0.55);
          box-shadow: 0 14px 30px rgba(24, 22, 20, 0.06);
        }
        .adm-kpi-icon {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .adm-kpi-label {
          font-size: 11.5px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #78716c;
          font-weight: 700;
        }
        .adm-kpi-value {
          font-family: 'Inter', sans-serif;
          font-size: 1.75rem;
          font-weight: 800;
          color: #161412;
          letter-spacing: -0.02em;
          margin: 8px 0 4px;
          font-variant-numeric: tabular-nums;
        }
        .adm-progress-track {
          height: 6px;
          background: #f1ede6;
          border-radius: 10px;
          overflow: hidden;
          margin-top: 12px;
        }
        .adm-progress-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 0.5s ease;
        }

        /* Status Pills */
        .adm-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 11px;
          border-radius: 20px;
          font-size: 11.5px;
          font-weight: 700;
        }
        .adm-pill-emerald { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
        .adm-pill-amber   { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
        .adm-pill-red     { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
        .adm-pill-blue    { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
        .adm-pill-purple  { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }
        .adm-pill-gold    { background: #fbf5e6; color: #8a6214; border: 1px solid rgba(207, 168, 95, 0.45); }
        .adm-pill-dark    { background: #181614; color: #e5c47c; }

        /* Product Cards */
        .adm-prod-card {
          background: #ffffff;
          border: 1px solid #eae5dc;
          border-radius: 20px;
          overflow: hidden;
          height: 100%;
          display: flex;
          flex-direction: column;
          transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 2px 10px rgba(24, 22, 20, 0.03);
        }
        .adm-prod-card:hover {
          transform: translateY(-4px);
          border-color: rgba(207, 168, 95, 0.65);
          box-shadow: 0 18px 36px rgba(24, 22, 20, 0.08);
        }
        .adm-prod-media {
          position: relative;
          padding-top: 86%;
          background: #faf8f4;
          overflow: hidden;
        }
        .adm-prod-media img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }
        .adm-prod-card:hover .adm-prod-media img {
          transform: scale(1.05);
        }
        .adm-prod-price-badge {
          position: absolute;
          bottom: 12px;
          left: 12px;
          background: rgba(17, 16, 14, 0.88);
          backdrop-filter: blur(8px);
          color: #f0c76e;
          border: 1px solid rgba(207, 168, 95, 0.45);
          padding: 5px 12px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }
        .adm-prod-ar-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(8px);
          color: #292524;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.03em;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .adm-icon-circle {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.6);
          background: rgba(255, 255, 255, 0.92);
          color: #181614;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }
        .adm-icon-circle:hover {
          background: #181614;
          color: #f0c76e;
          border-color: #181614;
        }
        .adm-icon-circle.danger:hover {
          background: #dc2626;
          color: #ffffff;
          border-color: #dc2626;
        }

        /* Stepper */
        .adm-stepper {
          display: inline-flex;
          align-items: center;
          background: #f6f4ef;
          border: 1px solid #e5dfd5;
          border-radius: 10px;
          padding: 2px;
        }
        .adm-stepper-btn {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          border: none;
          background: #ffffff;
          color: #181614;
          font-weight: 700;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
          box-shadow: 0 1px 2px rgba(0,0,0,0.06);
        }
        .adm-stepper-btn:hover {
          background: #181614;
          color: #f0c76e;
        }

        /* Tables */
        .adm-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }
        .adm-table thead th {
          background: #faf8f4;
          color: #78716c;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 13px 16px;
          border-bottom: 1px solid #eae5dc;
        }
        .adm-table tbody td {
          padding: 14px 16px;
          border-bottom: 1px solid #f2eee7;
          font-size: 13.5px;
          vertical-align: middle;
        }
        .adm-table tbody tr:last-child td { border-bottom: none; }
        .adm-table tbody tr:hover td { background: #fdfcf9; }

        /* Inputs */
        .adm-input, .adm-select {
          border: 1px solid #e2dcd2 !important;
          border-radius: 12px !important;
          padding: 10px 14px !important;
          font-size: 13.5px !important;
          background-color: #ffffff !important;
          transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
        }
        .adm-select {
          padding-right: 36px !important;
        }
        .adm-input:focus, .adm-select:focus {
          border-color: #cfa85f !important;
          box-shadow: 0 0 0 3px rgba(207, 168, 95, 0.18) !important;
          outline: none !important;
        }

        /* Toast */
        .adm-toast {
          position: fixed;
          top: 20px;
          right: 24px;
          z-index: 9999;
          background: #151412;
          color: #ffffff;
          border: 1px solid rgba(207, 168, 95, 0.55);
          padding: 13px 20px;
          border-radius: 16px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13.5px;
          font-weight: 600;
        }

        /* Mobile Drawer */
        .adm-mobile-backdrop {
          display: none;
        }
        @media (max-width: 991px) {
          .adm-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .adm-sidebar.mobile-open {
            transform: translateX(0);
          }
          .adm-mobile-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.55);
            backdrop-filter: blur(4px);
            z-index: 1035;
          }
          .adm-topbar {
            padding: 14px 18px;
          }
          .adm-content {
            padding: 20px 16px 64px;
          }
        }
      `}</style>

      {/* Notification Toast */}
      <AnimatePresence>
        {message && (
          <motion.div
            className="adm-toast"
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
          >
            <CheckCircle2 size={18} style={{ color: '#cfa85f', flexShrink: 0 }} />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div className="adm-mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ==========================================
          SIDEBAR NAVIGATION
         ========================================== */}
      <aside className={`adm-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="adm-brand">
          <div className="adm-brand-logo">
            <img src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" alt="Logo" />
          </div>
          <div className="flex-grow-1 min-w-0">
            <h6 className="adm-brand-title text-truncate">Shree Satyanarayan</h6>
            <span className="adm-brand-sub">Atelier Admin</span>
          </div>
          <button
            className="d-lg-none btn btn-sm text-white-50 p-1"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="adm-nav-scroll">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="adm-nav-group-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    className={`adm-nav-btn ${isActive ? 'active' : ''}`}
                    onClick={() => switchTab(item.id)}
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span className="adm-nav-badge">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="adm-sidebar-footer">
          <div className="d-flex align-items-center gap-2 px-2 py-1 mb-1">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
              style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg, #e5bf70, #b38635)', color: '#111', fontSize: '13px' }}
            >
              {(currentUser?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-white small fw-semibold text-truncate">{currentUser?.email || 'Administrator'}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>Store Administrator</div>
            </div>
          </div>
          <Link to="/" className="adm-storefront-link">
            <ExternalLink size={15} /> View Storefront
          </Link>
          <button onClick={handleLogout} className="adm-logout-btn">
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ==========================================
          MAIN CONTENT AREA
         ========================================== */}
      <div className="adm-main">
        {/* Top Bar */}
        <header className="adm-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              className="d-lg-none adm-btn-outline p-2"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="adm-page-title text-truncate">{tabMeta[activeTab]?.title || 'Admin Portal'}</h1>
              <p className="adm-page-sub d-none d-sm-block text-truncate">{tabMeta[activeTab]?.subtitle}</p>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => switchTab('settings')}
              className="adm-gold-ticker-pill d-none d-xl-inline-flex"
              title="Click to update live gold rates"
            >
              <span className="adm-gold-dot" />
              <span>22K: {formatINR(settings.goldRate22k || 7250)}/g</span>
              <span style={{ opacity: 0.35 }}>|</span>
              <span>24K: {formatINR(settings.goldRate24k || 7910)}/g</span>
            </button>

            <button type="button" onClick={openAddModal} className="adm-btn-gold">
              <Plus size={16} />
              <span className="d-none d-sm-inline">Add Product</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="adm-content">
          {/* KPI METRICS ROW (Dashboard & Products) */}
          {(activeTab === 'dashboard' || activeTab === 'products') && (
            <div className="row g-3 g-lg-4 mb-4">
              <div className="col-sm-6 col-xl-3">
                <div className="adm-kpi-card">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <div className="adm-kpi-label">Catalog Designs</div>
                      <div className="adm-kpi-value">{totalProducts}</div>
                    </div>
                    <div className="adm-kpi-icon" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                      <Boxes size={21} />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small text-muted">
                    <span>{totalStockUnits} total units</span>
                    <span className="fw-semibold text-dark">{categories.length} categories</span>
                  </div>
                  <div className="adm-progress-track">
                    <div className="adm-progress-fill" style={{ width: '100%', background: 'linear-gradient(90deg, #e5bf70, #cfa85f)' }} />
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="adm-kpi-card">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <div className="adm-kpi-label">Availability Rate</div>
                      <div className="adm-kpi-value text-success">{inStockPercent}%</div>
                    </div>
                    <div className="adm-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                      <CheckCircle2 size={21} />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small text-muted">
                    <span>{inStockCount} in stock</span>
                    <span>{outOfStockCount} out of stock</span>
                  </div>
                  <div className="adm-progress-track">
                    <div className="adm-progress-fill" style={{ width: `${inStockPercent}%`, background: '#10b981' }} />
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div
                  className="adm-kpi-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setActiveTab('products');
                    setStockStatusFilter('LOW_STOCK');
                  }}
                  title="Click to filter low stock items"
                >
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <div className="adm-kpi-label">Low Stock Alerts</div>
                      <div className="adm-kpi-value" style={{ color: lowStockCount > 0 ? '#d97706' : '#161412' }}>
                        {lowStockCount}
                      </div>
                    </div>
                    <div className="adm-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                      <AlertTriangle size={21} />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small text-muted">
                    <span>Items with 1–5 units</span>
                    <span className="fw-semibold" style={{ color: '#b45309' }}>View <ArrowUpRight size={13} /></span>
                  </div>
                  <div className="adm-progress-track">
                    <div
                      className="adm-progress-fill"
                      style={{
                        width: `${totalProducts ? Math.min(100, Math.round((lowStockCount / totalProducts) * 100)) : 0}%`,
                        background: '#f59e0b'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="adm-kpi-card" style={{ background: 'linear-gradient(135deg, #171512 0%, #24201a 100%)', borderColor: 'rgba(207, 168, 95, 0.35)', color: '#fff' }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <div className="adm-kpi-label" style={{ color: 'rgba(229, 196, 124, 0.8)' }}>Gross Revenue</div>
                      <div className="adm-kpi-value text-white">{formatINR(totalRevenue)}</div>
                    </div>
                    <div className="adm-kpi-icon" style={{ background: 'rgba(207, 168, 95, 0.18)', color: '#e5c47c' }}>
                      <TrendingUp size={21} />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    <span>{totalOrdersCount} orders</span>
                    <span>Avg {formatINR(avgOrderValue)}</span>
                  </div>
                  <div className="adm-progress-track" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <div className="adm-progress-fill" style={{ width: totalOrdersCount > 0 ? '75%' : '15%', background: 'linear-gradient(90deg, #f0c76e, #cfa85f)' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ==========================================
                DASHBOARD OVERVIEW TAB
               ========================================== */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="row g-4 mb-4">
                  {/* Category Distribution */}
                  <div className="col-lg-7">
                    <div className="adm-card p-4 h-100">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                          <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Collection Breakdown</h5>
                          <p className="text-muted small m-0">Distribution of jewellery pieces across categories</p>
                        </div>
                        <button onClick={() => setActiveTab('categories')} className="adm-btn-outline btn-sm">
                          Manage
                        </button>
                      </div>

                      <div className="d-flex flex-column gap-3">
                        {categories.map((cat) => {
                          const catItems = products.filter(p => p.category === cat);
                          const catCount = catItems.length;
                          const catStock = catItems.reduce((s, p) => s + (parseInt(p.stock) || 0), 0);
                          const pct = totalProducts > 0 ? Math.round((catCount / totalProducts) * 100) : 0;

                          return (
                            <div
                              key={cat}
                              className="p-3 rounded-4"
                              style={{ background: '#faf8f4', border: '1px solid #f0ebe1', cursor: 'pointer' }}
                              onClick={() => {
                                setSelectedCategoryFilter(cat);
                                setActiveTab('products');
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <div className="d-flex align-items-center gap-2">
                                  <span className="fw-bold text-dark">{cat}</span>
                                  <span className="adm-pill adm-pill-gold">{catCount} designs</span>
                                </div>
                                <span className="small text-muted fw-semibold">{catStock} units • {pct}%</span>
                              </div>
                              <div className="adm-progress-track m-0">
                                <div
                                  className="adm-progress-fill"
                                  style={{ width: `${Math.max(pct, 4)}%`, background: 'linear-gradient(90deg, #e5bf70, #b38635)' }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Quick Actions + Concierge Status */}
                  <div className="col-lg-5 d-flex flex-column gap-4">
                    <div className="adm-card p-4">
                      <h5 className="fw-bold mb-1" style={{ fontFamily: 'Playfair Display' }}>Quick Actions</h5>
                      <p className="text-muted small mb-3">Common storefront management tasks</p>

                      <div className="d-flex flex-column gap-2">
                        <button onClick={openAddModal} className="adm-btn-gold w-100 py-3">
                          <Plus size={18} /> Add New Jewellery Piece
                        </button>
                        <button onClick={() => setIsCatModalOpen(true)} className="adm-btn-dark w-100 py-3">
                          <FolderPlus size={17} /> Create New Category
                        </button>
                        <button onClick={() => setActiveTab('settings')} className="adm-btn-outline w-100 py-3">
                          <SettingsIcon size={17} /> Update Gold Rates &amp; WhatsApp
                        </button>
                      </div>
                    </div>

                    <div className="adm-card p-4 flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="fw-bold m-0">Storefront Live Status</h6>
                        <span className="adm-pill adm-pill-emerald">Active</span>
                      </div>
                      <div className="d-flex flex-column gap-3 small">
                        <div className="d-flex justify-content-between align-items-center pb-2 border-bottom">
                          <span className="text-muted">22K / 24K Gold Rate</span>
                          <span className="fw-bold text-dark">
                            {formatINR(settings.goldRate22k || 7250)} / {formatINR(settings.goldRate24k || 7910)}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center pb-2 border-bottom">
                          <span className="text-muted">AR-to-WhatsApp Concierge</span>
                          <span className={`adm-pill ${settings.whatsapp?.number ? 'adm-pill-emerald' : 'adm-pill-amber'}`}>
                            <MessageCircle size={12} /> {settings.whatsapp?.number ? 'Connected' : 'Not Set'}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="text-muted">Checkout Advance Deposit</span>
                          <span className="fw-bold text-dark">{taxConfig.depositPercentage || 30}% Online</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Second Row: Recent Orders & Low Stock Watchlist */}
                <div className="row g-4">
                  <div className="col-lg-7">
                    <div className="adm-card p-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Recent Orders</h5>
                          <p className="text-muted small m-0">Latest customer transactions</p>
                        </div>
                        <button onClick={() => setActiveTab('orders')} className="adm-btn-outline btn-sm">
                          View All ({totalOrdersCount})
                        </button>
                      </div>

                      {ordersEntries.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                          <ShoppingBag size={32} className="mb-2 opacity-25" />
                          <p className="m-0 small">No customer orders placed yet.</p>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="adm-table">
                            <thead>
                              <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {ordersEntries.slice(0, 5).map(([id, ord]) => (
                                <tr key={id}>
                                  <td>
                                    <span className="fw-bold text-dark">#{id.slice(-6)}</span>
                                    <div className="text-muted" style={{ fontSize: '11px' }}>
                                      {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : '—'}
                                    </div>
                                  </td>
                                  <td className="text-truncate" style={{ maxWidth: '180px' }}>{ord.customerEmail || 'Guest'}</td>
                                  <td className="fw-bold">{formatINR(ord.total)}</td>
                                  <td>
                                    <span className={`adm-pill ${getOrderStatusClass(ord.status)}`}>
                                      {ord.status || 'Paid'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-lg-5">
                    <div className="adm-card p-4 h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Restock Watchlist</h5>
                          <p className="text-muted small m-0">Designs with 5 or fewer units remaining</p>
                        </div>
                        <span className="adm-pill adm-pill-amber">{lowStockProducts.length} items</span>
                      </div>

                      {lowStockProducts.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                          <CheckCircle2 size={32} className="mb-2 text-success opacity-50" />
                          <p className="m-0 small">All catalog pieces are well-stocked!</p>
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-2">
                          {lowStockProducts.slice(0, 5).map((p) => {
                            const s = parseInt(p.stock) || 0;
                            return (
                              <div key={p.id} className="d-flex align-items-center justify-content-between p-2 rounded-3" style={{ background: '#faf8f4', border: '1px solid #f0ebe1' }}>
                                <div className="d-flex align-items-center gap-2 min-w-0">
                                  <img
                                    src={p.images?.showcase}
                                    alt={p.name}
                                    style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                                  />
                                  <div className="min-w-0">
                                    <div className="fw-semibold small text-truncate text-dark">{p.name}</div>
                                    <span className={`adm-pill ${s === 0 ? 'adm-pill-red' : 'adm-pill-amber'}`} style={{ fontSize: '10px', padding: '2px 8px' }}>
                                      {s === 0 ? 'Out of Stock' : `${s} left`}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  className="adm-btn-outline py-1 px-2 flex-shrink-0"
                                  style={{ fontSize: '11.5px' }}
                                  onClick={() => handleAdjustStockQuantity(p.id, 5)}
                                  title="Quick restock +5 units"
                                >
                                  +5 Stock
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==========================================
                PRODUCTS TAB
               ========================================== */}
            {activeTab === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {/* Search, Filter & View Switcher Bar */}
                <div className="adm-card p-3 p-md-4 mb-4">
                  <div className="row g-3 align-items-center">
                    <div className="col-lg-4">
                      <div className="position-relative">
                        <Search size={16} className="position-absolute text-muted" style={{ left: '14px', top: '50%', transform: 'translateY(-50%)', zIndex: 5 }} />
                        <input
                          type="text"
                          className="form-control adm-input"
                          style={{ paddingLeft: '40px' }}
                          placeholder="Search jewellery name or category..."
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="col-sm-6 col-lg-3">
                      <select
                        className="form-select adm-select"
                        value={selectedCategoryFilter}
                        onChange={e => setSelectedCategoryFilter(e.target.value)}
                      >
                        <option value="ALL">All Categories ({categories.length})</option>
                        {categories.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-sm-6 col-lg-3">
                      <select
                        className="form-select adm-select"
                        value={stockStatusFilter}
                        onChange={e => setStockStatusFilter(e.target.value)}
                      >
                        <option value="ALL">All Stock Statuses</option>
                        <option value="IN_STOCK">In Stock (&gt; 0)</option>
                        <option value="LOW_STOCK">Low Stock (1–5)</option>
                        <option value="OUT_OF_STOCK">Out of Stock (0)</option>
                      </select>
                    </div>

                    <div className="col-lg-2 d-flex align-items-center justify-content-lg-end gap-2">
                      <div className="d-inline-flex p-1 rounded-3" style={{ background: '#f4f0e8', border: '1px solid #e7e1d6' }}>
                        <button
                          type="button"
                          className={`btn btn-sm border-0 px-2 py-1 rounded-2 ${productViewMode === 'grid' ? 'bg-white shadow-sm text-dark' : 'text-muted'}`}
                          onClick={() => setProductViewMode('grid')}
                          title="Grid view"
                        >
                          <Grid size={16} />
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm border-0 px-2 py-1 rounded-2 ${productViewMode === 'table' ? 'bg-white shadow-sm text-dark' : 'text-muted'}`}
                          onClick={() => setProductViewMode('table')}
                          title="Table view"
                        >
                          <List size={16} />
                        </button>
                      </div>
                      <span className="small text-muted fw-semibold text-nowrap">{filteredProducts.length} shown</span>
                    </div>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="adm-card text-center py-5 text-muted">
                    <Gem size={36} className="mb-2 opacity-25" />
                    <h6 className="fw-bold text-dark">No jewellery pieces match your filters</h6>
                    <p className="small mb-3">Try clearing your search or selecting another category.</p>
                    <button
                      onClick={() => { setSearchQuery(''); setSelectedCategoryFilter('ALL'); setStockStatusFilter('ALL'); }}
                      className="adm-btn-outline"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : productViewMode === 'grid' ? (
                  <div className="row g-4">
                    {filteredProducts.map((p, index) => {
                      const stockVal = parseInt(p.stock) || 0;
                      const isInStock = stockVal > 0;
                      const isLowStock = stockVal > 0 && stockVal <= 5;

                      return (
                        <motion.div
                          key={p.id}
                          className="col-sm-6 col-lg-4 col-xl-3"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index * 0.025, 0.25) }}
                        >
                          <div className="adm-prod-card">
                            <div className="adm-prod-media">
                              <img src={p.images?.showcase} alt={p.name} />

                              <span className="adm-prod-ar-badge">
                                {getTryOnBadgeLabel(p.tryOnType)}
                              </span>

                              <span className="adm-prod-price-badge">
                                {formatINR(p.price)}
                              </span>

                              <div className="position-absolute d-flex gap-2" style={{ top: '12px', right: '12px' }}>
                                <button onClick={() => handleEditClick(p)} className="adm-icon-circle" title="Edit Product">
                                  <Edit2 size={14} />
                                </button>
                                <button onClick={() => handleDeleteProduct(p.id)} className="adm-icon-circle danger" title="Delete Product">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            <div className="p-3 d-flex flex-column flex-grow-1">
                              <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                <span className="text-uppercase fw-bold" style={{ fontSize: '10.5px', letterSpacing: '0.08em', color: '#9a6e19' }}>
                                  {p.category}
                                </span>
                                {p.isNewArrival && (
                                  <span className="adm-pill adm-pill-gold" style={{ fontSize: '10px', padding: '1px 7px' }}>New</span>
                                )}
                              </div>
                              <h6 className="fw-bold text-dark text-truncate mb-3" style={{ fontSize: '14.5px' }} title={p.name}>
                                {p.name}
                              </h6>

                              <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                                <button
                                  onClick={() => handleToggleStockStatus(p.id)}
                                  className={`adm-pill border-0 ${isInStock ? (isLowStock ? 'adm-pill-amber' : 'adm-pill-emerald') : 'adm-pill-red'}`}
                                  style={{ cursor: 'pointer' }}
                                  title="Click to toggle In-Stock / Out-of-Stock"
                                >
                                  {isInStock ? (isLowStock ? `Low (${stockVal})` : 'In Stock') : 'Out of Stock'}
                                </button>

                                <div className="adm-stepper">
                                  <button onClick={() => handleAdjustStockQuantity(p.id, -1)} className="adm-stepper-btn" title="Decrease stock">−</button>
                                  <span className="fw-bold px-2 small" style={{ minWidth: '28px', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{stockVal}</span>
                                  <button onClick={() => handleAdjustStockQuantity(p.id, 1)} className="adm-stepper-btn" title="Increase stock">+</button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="adm-card overflow-hidden">
                    <div className="table-responsive">
                      <table className="adm-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>AR Placement</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProducts.map((p) => {
                            const stockVal = parseInt(p.stock) || 0;
                            const isInStock = stockVal > 0;
                            const isLowStock = stockVal > 0 && stockVal <= 5;
                            return (
                              <tr key={p.id}>
                                <td>
                                  <div className="d-flex align-items-center gap-3">
                                    <img
                                      src={p.images?.showcase}
                                      alt={p.name}
                                      style={{ width: '46px', height: '46px', borderRadius: '12px', objectFit: 'cover', border: '1px solid #ece7de' }}
                                    />
                                    <div>
                                      <div className="fw-bold text-dark">{p.name}</div>
                                      <div className="text-muted" style={{ fontSize: '11.5px' }}>ID: {p.id}</div>
                                    </div>
                                  </div>
                                </td>
                                <td><span className="adm-pill adm-pill-gold">{p.category}</span></td>
                                <td className="text-muted small fw-semibold">{getTryOnBadgeLabel(p.tryOnType)}</td>
                                <td className="fw-bold text-dark">{formatINR(p.price)}</td>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    <button
                                      onClick={() => handleToggleStockStatus(p.id)}
                                      className={`adm-pill border-0 ${isInStock ? (isLowStock ? 'adm-pill-amber' : 'adm-pill-emerald') : 'adm-pill-red'}`}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      {isInStock ? (isLowStock ? 'Low' : 'In Stock') : 'Out'}
                                    </button>
                                    <div className="adm-stepper">
                                      <button onClick={() => handleAdjustStockQuantity(p.id, -1)} className="adm-stepper-btn">−</button>
                                      <span className="fw-bold px-2 small">{stockVal}</span>
                                      <button onClick={() => handleAdjustStockQuantity(p.id, 1)} className="adm-stepper-btn">+</button>
                                    </div>
                                  </div>
                                </td>
                                <td className="text-end">
                                  <div className="d-inline-flex gap-2">
                                    <button onClick={() => handleEditClick(p)} className="adm-btn-outline py-1 px-2" title="Edit">
                                      <Edit2 size={14} />
                                    </button>
                                    <button onClick={() => handleDeleteProduct(p.id)} className="adm-btn-outline py-1 px-2 text-danger" title="Delete">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ==========================================
                CATEGORIES TAB
               ========================================== */}
            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="adm-card overflow-hidden"
              >
                <div className="p-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Storefront Categories</h5>
                    <p className="text-muted small m-0">Organize your jewellery catalog and navigation filters</p>
                  </div>
                  <button onClick={() => setIsCatModalOpen(true)} className="adm-btn-gold">
                    <Plus size={16} /> Add Category
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>Linked Designs</th>
                        <th>Total Stock</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat, idx) => {
                        const catProds = products.filter(p => p.category === cat);
                        const stockSum = catProds.reduce((s, p) => s + (parseInt(p.stock) || 0), 0);
                        return (
                          <tr key={idx}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div className="adm-kpi-icon" style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#fbf5e6', color: '#9a6e19' }}>
                                  <Tag size={15} />
                                </div>
                                <span className="fw-bold text-dark">{cat}</span>
                              </div>
                            </td>
                            <td><span className="adm-pill adm-pill-gold">{catProds.length} products</span></td>
                            <td className="text-muted fw-semibold">{stockSum} units</td>
                            <td className="text-end">
                              <button
                                onClick={() => handleDeleteCategory(cat)}
                                className="adm-btn-outline py-1 px-2 text-danger"
                                title="Delete Category"
                              >
                                <Trash2 size={15} />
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

            {/* ==========================================
                ORDERS TAB
               ========================================== */}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="adm-card overflow-hidden"
              >
                <div className="p-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Customer Orders</h5>
                    <p className="text-muted small m-0">Update order fulfilment status in real time</p>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <select
                      className="form-select adm-select"
                      style={{ width: 'auto', minWidth: '160px' }}
                      value={orderStatusFilter}
                      onChange={e => setOrderStatusFilter(e.target.value)}
                    >
                      <option value="ALL">All Statuses ({totalOrdersCount})</option>
                      <option value="Paid">Paid</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                    <button onClick={fetchData} className="adm-btn-outline" title="Refresh Orders">
                      <RefreshCw size={15} />
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Customer Email</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map(([id, order]) => (
                        <tr key={id}>
                          <td><span className="fw-bold text-dark">#{id.slice(-6)}</span></td>
                          <td className="text-muted">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}</td>
                          <td className="fw-medium">{order.customerEmail || 'Guest'}</td>
                          <td><strong className="text-dark">{formatINR(order.total)}</strong></td>
                          <td>
                            <span className={`adm-pill ${getOrderStatusClass(order.status)}`}>
                              {order.status || 'Paid'}
                            </span>
                          </td>
                          <td style={{ maxWidth: '170px' }}>
                            <select
                              className="form-select form-select-sm adm-select"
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
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center py-5 text-muted">
                            <ShoppingBag size={30} className="mb-2 opacity-25 d-block mx-auto" />
                            No orders match this filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* ==========================================
                USERS TAB
               ========================================== */}
            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="adm-card overflow-hidden"
              >
                <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Registered Customers &amp; Admins</h5>
                    <p className="text-muted small m-0">Manage user roles and portal access</p>
                  </div>
                  <button className="adm-btn-outline" onClick={fetchData}>
                    <RefreshCw size={15} /> Refresh
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Account</th>
                        <th>User ID</th>
                        <th>Role</th>
                        <th>Permissions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(users).length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center text-muted py-5">
                            No registered users found in database yet.
                          </td>
                        </tr>
                      ) : (
                        Object.entries(users).map(([uid, user]) => (
                          <tr key={uid}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                  style={{ width: '34px', height: '34px', background: user.role === 'admin' ? '#181614' : '#f1ede6', color: user.role === 'admin' ? '#e5c47c' : '#57534e', fontSize: '13px' }}
                                >
                                  {(user.email || 'U').charAt(0).toUpperCase()}
                                </div>
                                <span className="fw-semibold text-dark">{user.email || 'N/A'}</span>
                              </div>
                            </td>
                            <td><code className="small text-muted">{uid}</code></td>
                            <td>
                              <span className={`adm-pill ${user.role === 'admin' ? 'adm-pill-dark' : 'adm-pill-gold'}`}>
                                {user.role === 'admin' && <Shield size={11} />}
                                {user.role || 'user'}
                              </span>
                            </td>
                            <td style={{ maxWidth: '160px' }}>
                              <select
                                className="form-select form-select-sm adm-select"
                                value={user.role || 'user'}
                                onChange={(e) => updateUserRole(uid, e.target.value)}
                                disabled={uid === currentUser?.uid}
                              >
                                <option value="user">Customer</option>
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

            {/* ==========================================
                TAXES & CHARGES TAB
               ========================================== */}
            {activeTab === 'taxes' && (
              <motion.div
                key="taxes"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="d-flex flex-column gap-4"
              >
                <div className="adm-card p-4 p-md-5">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                      <h5 className="m-0 fw-bold" style={{ fontFamily: 'Playfair Display' }}>Advance Payment &amp; Deposit Rule</h5>
                      <p className="text-muted small m-0 mt-1">Configure the required online deposit percentage during Razorpay checkout.</p>
                    </div>
                    <button onClick={handleSaveTaxConfig} className="adm-btn-gold">
                      <Check size={16} /> Save Tax Setup
                    </button>
                  </div>

                  <div className="p-4 rounded-4" style={{ background: '#fbf8f1', border: '1px solid rgba(207, 168, 95, 0.35)' }}>
                    <div className="row g-3 align-items-center">
                      <div className="col-md-5">
                        <label className="form-label fw-bold small text-uppercase text-muted">Required Advance Deposit (%)</label>
                        <select
                          className="form-select adm-select fw-bold"
                          value={taxConfig.depositPercentage || 30}
                          onChange={e => setTaxConfig({ ...taxConfig, depositPercentage: parseInt(e.target.value) || 100 })}
                        >
                          <option value={100}>100% — Full Payment Required</option>
                          <option value={50}>50% — Partial Advance Deposit</option>
                          <option value={40}>40% — Partial Advance Deposit</option>
                          <option value={30}>30% — Partial Advance Deposit</option>
                          <option value={25}>25% — Partial Advance Deposit</option>
                          <option value={20}>20% — Partial Advance Deposit</option>
                        </select>
                      </div>
                      <div className="col-md-7">
                        <div className="p-3 bg-white rounded-3 small" style={{ border: '1px solid #ebe5da' }}>
                          <span className="adm-pill adm-pill-emerald mb-2">Live Customer Checkout Rule</span>
                          <div className="text-dark">
                            Customers pay <strong>{taxConfig.depositPercentage || 30}%</strong> online via Razorpay.
                            The remaining <strong>{100 - (taxConfig.depositPercentage || 30)}%</strong> balance is payable on delivery or store pickup.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="adm-card p-4 p-md-5">
                  <h5 className="fw-bold mb-1" style={{ fontFamily: 'Playfair Display' }}>Dynamic Taxes &amp; Making Charges</h5>
                  <p className="text-muted small mb-4">Add GST, making charges, or fixed insurance fees applied to the order subtotal.</p>

                  <form onSubmit={handleAddTaxItem} className="row g-2 mb-4 p-3 rounded-4" style={{ background: '#faf8f4', border: '1px solid #eee9df' }}>
                    <div className="col-md-5">
                      <input
                        type="text"
                        className="form-control adm-input"
                        placeholder="Charge Name (e.g. CGST, SGST, Making Charges)"
                        value={newTaxName}
                        onChange={e => setNewTaxName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="number"
                        step="0.01"
                        className="form-control adm-input"
                        placeholder="Rate / Amount"
                        value={newTaxRate}
                        onChange={e => setNewTaxRate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-2">
                      <select
                        className="form-select adm-select"
                        value={newTaxType}
                        onChange={e => setNewTaxType(e.target.value)}
                      >
                        <option value="percent">% Percent</option>
                        <option value="fixed">₹ Fixed</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <button type="submit" className="adm-btn-dark w-100 h-100">
                        <Plus size={15} /> Add Rule
                      </button>
                    </div>
                  </form>

                  <div className="table-responsive rounded-4 border">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Rule / Charge Name</th>
                          <th>Rate / Value</th>
                          <th>Calculation Type</th>
                          <th className="text-end" style={{ width: '80px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(taxConfig.taxes || []).map((item) => (
                          <tr key={item.id}>
                            <td>
                              <input
                                type="text"
                                className="form-control form-control-sm border-0 fw-semibold bg-transparent"
                                value={item.name}
                                onChange={e => handleUpdateTaxItem(item.id, 'name', e.target.value)}
                              />
                            </td>
                            <td style={{ maxWidth: '160px' }}>
                              <div className="input-group input-group-sm">
                                <input
                                  type="number"
                                  step="0.01"
                                  className="form-control border-0 fw-bold bg-transparent"
                                  value={item.rate}
                                  onChange={e => handleUpdateTaxItem(item.id, 'rate', e.target.value)}
                                />
                                <span className="input-group-text bg-transparent border-0 fw-bold text-muted">
                                  {item.type === 'percent' ? '%' : '₹'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <select
                                className="form-select form-select-sm border-0 bg-transparent"
                                value={item.type}
                                onChange={e => handleUpdateTaxItem(item.id, 'type', e.target.value)}
                              >
                                <option value="percent">% Percentage on Subtotal</option>
                                <option value="fixed">Fixed ₹ Amount</option>
                              </select>
                            </td>
                            <td className="text-end">
                              <button
                                type="button"
                                onClick={() => handleDeleteTaxItem(item.id)}
                                className="adm-btn-outline py-1 px-2 text-danger"
                                title="Delete Charge Rule"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {(!taxConfig.taxes || taxConfig.taxes.length === 0) && (
                          <tr>
                            <td colSpan="4" className="text-center text-muted py-4">No tax or charge rules added yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 d-flex justify-content-end">
                    <button onClick={handleSaveTaxConfig} className="adm-btn-gold px-4 py-3">
                      <Check size={16} /> Save Tax &amp; Advance Configuration
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==========================================
                SETTINGS TAB
               ========================================== */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <form onSubmit={handleSaveSettings} className="d-flex flex-column gap-4">
                  {/* Live Gold Rates */}
                  <div className="adm-card p-4 p-md-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div>
                        <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Live Gold Rates &amp; Storefront Ticker</h5>
                        <p className="text-muted small m-0">Displayed across the storefront header and product pages</p>
                      </div>
                      <button type="submit" className="adm-btn-gold">
                        <Check size={16} /> Save All Settings
                      </button>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase text-muted">22K Gold Rate (₹ / gram)</label>
                        <input
                          type="number"
                          className="form-control adm-input"
                          value={settings.goldRate22k || ''}
                          onChange={e => setSettings({ ...settings, goldRate22k: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase text-muted">24K Gold Rate (₹ / gram)</label>
                        <input
                          type="number"
                          className="form-control adm-input"
                          value={settings.goldRate24k || ''}
                          onChange={e => setSettings({ ...settings, goldRate24k: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-bold text-uppercase text-muted">Hero Marquee Ticker Text</label>
                        <input
                          type="text"
                          className="form-control adm-input"
                          placeholder="e.g. Live Gold Rate: ₹7,250/gm - Exclusive Luxury Jewellery Collection"
                          value={settings.marqueeText || ''}
                          onChange={e => setSettings({ ...settings, marqueeText: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact & WhatsApp Concierge */}
                  <div className="row g-4">
                    <div className="col-lg-6">
                      <div className="adm-card p-4 h-100">
                        <h5 className="fw-bold mb-1" style={{ fontFamily: 'Playfair Display' }}>Contact Information</h5>
                        <p className="text-muted small mb-4">Shown on footer, invoices, and contact page</p>

                        <div className="d-flex flex-column gap-3">
                          <div>
                            <label className="form-label small fw-bold text-uppercase text-muted">Contact Phone</label>
                            <input
                              type="text"
                              className="form-control adm-input"
                              value={settings.contact?.phone || ''}
                              onChange={e => setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })}
                            />
                          </div>
                          <div>
                            <label className="form-label small fw-bold text-uppercase text-muted">Support Email</label>
                            <input
                              type="email"
                              className="form-control adm-input"
                              value={settings.contact?.email || ''}
                              onChange={e => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })}
                            />
                          </div>
                          <div>
                            <label className="form-label small fw-bold text-uppercase text-muted">Showroom Address</label>
                            <textarea
                              className="form-control adm-input"
                              rows="2"
                              value={settings.contact?.address || ''}
                              onChange={e => setSettings({ ...settings, contact: { ...settings.contact, address: e.target.value } })}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-6">
                      <div className="adm-card p-4 h-100">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>WhatsApp Concierge</h5>
                          <span className="adm-pill adm-pill-emerald"><MessageCircle size={12} /> AR-to-WhatsApp</span>
                        </div>
                        <p className="text-muted small mb-4">Powers the floating WhatsApp button and AR Try-On product enquiries</p>

                        <div className="d-flex flex-column gap-3">
                          <div className="p-3 rounded-4 d-flex align-items-center justify-content-between" style={{ background: '#faf8f4', border: '1px solid #eee9df' }}>
                            <div>
                              <div className="fw-bold small text-dark">Enable Floating WhatsApp Button</div>
                              <div className="text-muted" style={{ fontSize: '12px' }}>Show quick chat icon across storefront pages</div>
                            </div>
                            <input
                              type="checkbox"
                              className="form-check-input m-0"
                              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                              checked={!!settings.whatsapp?.enabled}
                              onChange={e => setSettings({ ...settings, whatsapp: { ...settings.whatsapp, enabled: e.target.checked } })}
                            />
                          </div>

                          <div>
                            <label className="form-label small fw-bold text-uppercase text-muted">WhatsApp Number (with country code)</label>
                            <input
                              type="text"
                              className="form-control adm-input"
                              placeholder="e.g. 919876543210"
                              value={settings.whatsapp?.number || ''}
                              onChange={e => setSettings({ ...settings, whatsapp: { ...settings.whatsapp, number: e.target.value } })}
                            />
                            <div className="text-muted mt-2" style={{ fontSize: '12px' }}>
                              Include country code without <code>+</code> or spaces (e.g. <code>919876543210</code>). Customers tapping <strong>Enquire on WhatsApp</strong> in AR Try-On will message this number with the exact product details.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Terms & Privacy Rules */}
                  <div className="adm-card p-4 p-md-5">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                      <div>
                        <h5 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display' }}>Terms &amp; Privacy Policy Rules ({termsRules.length})</h5>
                        <p className="text-muted small m-0">Displayed to customers during checkout and registration</p>
                      </div>
                      <span className="adm-pill adm-pill-dark">Synced to Firebase JSON</span>
                    </div>

                    <div className="d-flex gap-2 mb-3">
                      <input
                        type="text"
                        className="form-control adm-input"
                        placeholder="Add a new terms or privacy policy clause..."
                        value={newRuleText}
                        onChange={e => setNewRuleText(e.target.value)}
                      />
                      <button type="button" onClick={handleAddTermsRule} className="adm-btn-dark text-nowrap">
                        <Plus size={15} /> Add Rule
                      </button>
                    </div>

                    <div className="d-flex flex-column gap-2">
                      {termsRules.map((rule, idx) => (
                        <div key={idx} className="d-flex align-items-center gap-2 p-2 rounded-3" style={{ background: '#faf8f4', border: '1px solid #eee9df' }}>
                          <span className="adm-pill adm-pill-gold">{idx + 1}</span>
                          <input
                            type="text"
                            className="form-control form-control-sm border-0 bg-transparent fw-medium text-dark"
                            value={rule}
                            onChange={e => handleUpdateTermsRule(idx, e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteTermsRule(idx)}
                            className="adm-btn-outline py-1 px-2 text-danger"
                            title="Delete Rule"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                      {termsRules.length === 0 && (
                        <p className="text-muted small text-center py-3 m-0">No rules added yet.</p>
                      )}
                    </div>

                    <div className="mt-4 d-flex justify-content-end">
                      <button type="submit" className="adm-btn-gold px-5 py-3">
                        <Check size={16} /> Save Settings &amp; Policy Rules
                      </button>
                    </div>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ==========================================
          ADD CATEGORY MODAL
         ========================================== */}
      {isCatModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,0.68)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '440px', borderRadius: '22px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ background: '#141311', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h5 className="m-0 fw-bold" style={{ color: '#e5c47c', fontFamily: 'Playfair Display' }}>Add New Category</h5>
              <button onClick={() => setIsCatModalOpen(false)} className="btn btn-sm text-white-50 p-1"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddCategory} className="p-4">
              <div className="mb-4">
                <label className="form-label fw-bold small text-muted text-uppercase">Category Name</label>
                <input
                  type="text"
                  className="form-control adm-input"
                  placeholder="e.g. Diamond Pendants"
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setIsCatModalOpen(false)} className="adm-btn-outline">Cancel</button>
                <button type="submit" className="adm-btn-gold">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          PRODUCT EDIT / ADD MODAL (2-STEP + AI PROMPTS)
         ========================================== */}
      {isModalOpen && (() => {
        const nameStr = productForm.name || 'Indian Gold Jewelry';
        const categoryStr = productForm.category || 'Jewelry';
        const descStr = productForm.description ? ` (${productForm.description})` : '';

        const inputHeader = `No model, just jewellery with transparent background.\n\nInput: The user uploads a raw image of "${nameStr}" (${categoryStr})${descStr}. Generate an isolated 3D product render for AR Virtual Try-On.`;
        const universalFooter = `\n\nMandatory Constraints:\n• No model, just jewellery with transparent background\n• Pure transparent background (PNG) or solid pure white (#FFFFFF)\n• ZERO human model, no skin, no face, no neck, no ears, no wrists, no hands, no fingers, no mannequins, no stands\n• 100% exact 1:1 match to uploaded product (identical stones, carvings, proportions, 22K gold color)\n• Symmetrical, perfectly centered, upright orientation ready for AR camera overlay\n• Ultra photorealistic 8K macro sharp studio detail, no watermark`;

        let showcaseDisplay = '';
        let productSpecificBody = '';

        switch (productForm.tryOnType) {
          case 'bangles':
            productSpecificBody = `\n\nProduct: Bangles / Kadas\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: Front-facing eye-level 30-degree isometric view showing the full circular round opening and outer carved rim profile simultaneously\n• Placement & Orientation: Centered in frame, balanced horizontal level axis, open hollow center as worn on a wrist\n• Details: Exact carvings, motifs, width, thickness, and 22K yellow gold polish`;
            showcaseDisplay = 'displayed gracefully in a pair resting on folded beige silk satin fabric, soft golden reflections.';
            break;
          case 'rings':
            productSpecificBody = `\n\nProduct: Finger Ring\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: 45-degree elevated top-front angle (three-quarter top view) showcasing top stone facets and band depth\n• Placement & Orientation: Centered in frame, upright with main gemstone/motif at top center facing camera and circular ring band at bottom\n• Details: Exact center gemstone, halo diamonds, prongs, band thickness, and gold luster`;
            showcaseDisplay = 'resting inside a royal blue velvet jewelry box with macro focus on diamond facets, 8K resolution studio photo.';
            break;
          case 'necklaces': {
            const isTemple = (productForm.name + productForm.category + productForm.description).toLowerCase().includes('temple') || (productForm.name + productForm.category).toLowerCase().includes('kundan') || (productForm.name + productForm.category).toLowerCase().includes('haram');
            productSpecificBody = `\n\nProduct: ${isTemple ? 'Temple / Kundan ' : ''}Necklace\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: Straight-on direct front view (0-degree eye-level elevation, flat vertical plane, zero perspective distortion)\n• Placement & Orientation: Symmetrical front-facing natural U-shaped wearable curve draped with top chain open wide and center pendant hanging straight down at bottom center\n• Details: Exact gemstones, filigree, engraving depth, bead drops, and 22K gold finish`;
            showcaseDisplay = 'elegantly displayed on a luxury dark velvet jewelry bust, studio lighting, golden accents.';
            break;
          }
          case 'earrings':
            productSpecificBody = `\n\nProduct: Pair of Earrings / Jhumkas\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: Flat straight-on 90-degree front elevation view (eye-level, parallel to camera lens, zero tilt)\n• Placement & Orientation: Symmetrical pair arranged side-by-side horizontally with equal spacing, studs/hooks at top and jhumka domes/pearl drops dangling vertically straight down\n• Details: Exact carvings, pearls, gemstones, dimensions, and bilateral symmetry`;
            showcaseDisplay = 'paired side-by-side on a polished white marble pedestal, soft ambient studio lighting.';
            break;
          case 'maang_tikka':
            productSpecificBody = `\n\nProduct: Maang Tikka (Forehead Ornament)\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: Direct straight-on vertical front view (flat 0-degree elevation, parallel to camera)\n• Placement & Orientation: Symmetrical vertical center alignment, top hook at top hanging straight down vertically to center tikka medallion at bottom\n• Details: Exact gemstones, pearl drops, floral motif, and delicate chain links`;
            showcaseDisplay = 'laid flat on a dark royal velvet surface with intricate golden background reflections.';
            break;
          default:
            productSpecificBody = `\n\nProduct: Jewelry Piece\n• Requirement: No model, just jewellery with transparent background\n• Camera Angle & Perspective: Straight-on front view (eye-level elevation, balanced wearable angle)\n• Placement & Orientation: Centered in frame in upright front-facing wearable orientation\n• Details: Exact stones, carvings, metal color, and proportions matching uploaded image`;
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
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,10,0.7)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div style={{ background: '#fff', width: '100%', maxWidth: '840px', borderRadius: '24px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', maxHeight: '92vh', overflowY: 'auto', position: 'relative' }}>
              <div style={{ background: 'linear-gradient(135deg, #161513 0%, #24211c 100%)', borderRadius: '24px 24px 0 0', padding: '22px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ margin: 0, color: '#e5c47c', fontFamily: 'Playfair Display, serif', fontSize: '1.55rem' }}>
                    {editingProductId ? 'Edit Jewellery Piece' : 'Add New Jewellery Piece'}
                  </h4>
                  <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem' }}>
                    Step {modalStep} of 2 — {modalStep === 1 ? 'Product Details & Pricing' : 'Images & AI Prompt Studio'}
                  </p>
                </div>
                <button onClick={closeModal} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ height: '4px', background: '#f0ece4' }}>
                <div style={{ height: '100%', width: modalStep === 1 ? '50%' : '100%', background: 'linear-gradient(90deg, #dfaa43, #f0c060)', transition: 'width 0.4s ease' }} />
              </div>

              <div style={{ padding: '26px 30px 30px' }}>
                <form onSubmit={handleSaveProduct}>
                  {modalStep === 1 && (
                    <div>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-bold text-muted text-uppercase small">Product Name</label>
                          <input type="text" className="form-control adm-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="e.g. Royal Kundan Necklace" required />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-bold text-muted text-uppercase small">Category</label>
                          <select className="form-select adm-select" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} required>
                            <option value="">Select Category</option>
                            {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">Price (₹)</label>
                          <input type="number" step="0.01" className="form-control adm-input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} placeholder="0.00" required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">Stock Quantity</label>
                          <input type="number" className="form-control adm-input" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-bold text-muted text-uppercase small">AR Try-On Placement</label>
                          <select className="form-select adm-select" value={productForm.tryOnType} onChange={(e) => setProductForm({ ...productForm, tryOnType: e.target.value })} required>
                            <option value="">Select Type</option>
                            <option value="bangles">Bangles (Wrist)</option>
                            <option value="rings">Rings (Finger)</option>
                            <option value="necklaces">Necklaces (Neck &amp; Collarbone)</option>
                            <option value="earrings">Earrings (Ear Lobes)</option>
                            <option value="maang_tikka">Maang Tikka (Forehead Center)</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-bold text-muted text-uppercase small">Description</label>
                          <textarea className="form-control adm-input" rows="2" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} placeholder="Craftsmanship, gold purity, gemstones..." />
                        </div>
                        <div className="col-12">
                          <label className="d-flex align-items-center gap-2 small fw-semibold text-dark" style={{ cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              className="form-check-input m-0"
                              checked={!!productForm.isNewArrival}
                              onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                            />
                            Highlight as New Arrival on Storefront
                          </label>
                        </div>
                      </div>
                      <div className="d-flex justify-content-end gap-2 mt-4">
                        <button type="button" onClick={closeModal} className="adm-btn-outline">Cancel</button>
                        <button type="button" onClick={() => setModalStep(2)} className="adm-btn-gold">Next: Images &amp; AI Prompts →</button>
                      </div>
                    </div>
                  )}

                  {modalStep === 2 && (
                    <div>
                      <div className="p-3 mb-4 rounded-4" style={{ background: '#fbf8f1', border: '1px solid rgba(207,168,95,0.35)' }}>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <Sparkles size={18} style={{ color: '#b58939' }} />
                          <h6 className="m-0 fw-bold text-dark">AI Image Prompt Studio</h6>
                        </div>
                        <p className="text-muted small mb-3">
                          Tailored prompts for <strong>"{nameStr}"</strong> ({productForm.tryOnType || 'jewellery'}). Copy into Midjourney, DALL-E, or Imagen.
                        </p>

                        <div className="row g-3">
                          <div className="col-md-6">
                            <div className="p-3 bg-white border rounded-3 h-100 d-flex flex-column justify-content-between">
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="adm-pill adm-pill-dark">1. Showcase Prompt</span>
                                  <button type="button" onClick={() => copyPrompt(showcasePrompt, 'showcase')} className="adm-btn-outline py-1 px-2" style={{ fontSize: '11.5px' }}>
                                    {copiedShowcase ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                                  </button>
                                </div>
                                <div className="p-2 rounded-3 text-dark small font-monospace" style={{ background: '#faf8f4', fontSize: '0.78rem', maxHeight: '105px', overflowY: 'auto' }}>
                                  {showcasePrompt}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="col-md-6">
                            <div className="p-3 bg-white border rounded-3 h-100 d-flex flex-column justify-content-between">
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="adm-pill adm-pill-gold">2. Try-On Transparent</span>
                                  <button type="button" onClick={() => copyPrompt(tryonPrompt, 'tryon')} className="adm-btn-outline py-1 px-2" style={{ fontSize: '11.5px' }}>
                                    {copiedTryon ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                                  </button>
                                </div>
                                <div className="p-2 rounded-3 text-dark small font-monospace" style={{ background: '#faf8f4', fontSize: '0.78rem', maxHeight: '105px', overflowY: 'auto' }}>
                                  {tryonPrompt}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="row g-3">
                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${showcasePreview ? '#cfa85f' : '#ddd6c9'}`, borderRadius: '16px', padding: '16px', textAlign: 'center', background: '#faf8f4' }}>
                            <p className="fw-bold small mb-2">Showcase Image</p>
                            {showcasePreview ? (
                              <img src={showcasePreview} alt="preview" style={{ width: '100%', height: '130px', objectFit: 'contain' }} />
                            ) : (
                              <p className="text-muted small py-4 m-0">No image selected</p>
                            )}
                            <input type="file" accept="image/*" id="showcase-file" style={{ display: 'none' }} onChange={(e) => handleFileChange(e.target.files[0], 'showcase')} required={!editingProductId} />
                            <label htmlFor="showcase-file" className="adm-btn-dark mt-2" style={{ fontSize: '12px', padding: '7px 14px' }}>
                              <ImageIcon size={14} /> Choose Showcase File
                            </label>
                          </div>
                        </div>

                        <div className="col-md-6">
                          <div style={{ border: `2px dashed ${tryonPreview ? '#cfa85f' : '#ddd6c9'}`, borderRadius: '16px', padding: '16px', textAlign: 'center', background: '#faf8f4' }}>
                            <p className="fw-bold small mb-2">Try-On Transparent PNG</p>
                            {tryonPreview ? (
                              <img src={tryonPreview} alt="preview" style={{ width: '100%', height: '130px', objectFit: 'contain' }} />
                            ) : (
                              <p className="text-muted small py-4 m-0">No image selected</p>
                            )}
                            <input type="file" accept="image/*" id="tryon-file" style={{ display: 'none' }} onChange={(e) => handleFileChange(e.target.files[0], 'tryon')} required={!editingProductId} />
                            <label htmlFor="tryon-file" className="adm-btn-dark mt-2" style={{ fontSize: '12px', padding: '7px 14px' }}>
                              <ImageIcon size={14} /> Choose Try-On File
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between mt-4">
                        <button type="button" onClick={() => setModalStep(1)} className="adm-btn-outline">← Back</button>
                        <button type="submit" disabled={isUploading} className="adm-btn-gold px-4">
                          {isUploading ? 'Saving...' : (editingProductId ? 'Update Product' : 'Save Product')}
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
  );
}
