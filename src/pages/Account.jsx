import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';
import { useNavigate, Link } from 'react-router-dom';
import { User, Package, MapPin, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';

const Account = () => {
    const { currentUser, userRole } = useAuth();
    const navigate = useNavigate();
    
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('orders');

    useEffect(() => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        const fetchUserOrders = async () => {
            try {
                const ordersRef = query(ref(db, 'orders'), orderByChild('userId'), equalTo(currentUser.uid));
                const snapshot = await get(ordersRef);
                
                if (snapshot.exists()) {
                    const ordersData = [];
                    snapshot.forEach((childSnapshot) => {
                        ordersData.push({ id: childSnapshot.key, ...childSnapshot.val() });
                    });
                    // Sort by newest first
                    ordersData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setOrders(ordersData);
                }
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserOrders();
    }, [currentUser, navigate]);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    if (!currentUser) return null;

    return (
        <motion.div 
            className="py-5 bg-white min-vh-100 page-padding-top"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            <style>{`
                .account-sidebar-btn { transition: all 0.2s ease; }
                .account-sidebar-btn:hover:not(.active) { background-color: rgba(0,0,0,0.02) !important; transform: translateX(5px); color: var(--clr-gold-theme) !important; }
                .account-sidebar-btn.active { background-color: rgba(204, 164, 80, 0.1) !important; color: var(--clr-gold-theme) !important; border-right: 3px solid var(--clr-gold-theme) !important; }
                
                .account-card-hover { transition: all 0.3s ease; }
                .account-card-hover:hover { transform: translateY(-3px); box-shadow: 0 4px 15px rgba(0,0,0,0.08) !important; }
                
                .table-row-hover { transition: all 0.2s ease; border-bottom: 1px solid #dee2e6; }
                .table-row-hover:hover { background-color: #f8f9fa !important; transform: scale(1.01); }
                
                .badge-admin-hover { transition: all 0.2s ease; }
                .badge-admin-hover:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(204, 164, 80, 0.3); }
                
                .luxury-table { color: #212529; }
                .luxury-table thead th { background-color: transparent !important; color: var(--clr-gold-theme) !important; border-bottom: 2px solid #dee2e6 !important; font-family: var(--font-heading); text-transform: uppercase; font-weight: 500; letter-spacing: 1px; }
                .luxury-table td { border-color: #dee2e6 !important; color: #6c757d; }
            `}</style>
            <div className="container">
                <div className="row g-4">
                    {/* Sidebar */}
                    <div className="col-lg-3">
                        <div className="bg-white rounded-4 shadow-sm border p-4 text-center mb-4 account-card-hover">
                            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '80px', height: '80px', backgroundColor: 'rgba(204, 164, 80, 0.1)' }}>
                                <User size={40} style={{ color: 'var(--clr-gold-theme)' }} />
                            </div>
                            <h5 className="fw-bold mb-1 text-dark">{currentUser.displayName || 'Customer'}</h5>
                            <p className="text-muted small mb-3">{currentUser.email}</p>
                            {userRole === 'admin' && (
                                <Link to="/admin" className="text-decoration-none mb-3 d-inline-block px-3 py-2 badge-admin-hover fw-bold rounded" style={{ backgroundColor: 'var(--clr-gold-theme)', color: '#000', fontSize: '0.8rem' }}>
                                    Admin Panel Access
                                </Link>
                            )}
                        </div>

                        <motion.div 
                            className="bg-white rounded-4 shadow-sm border overflow-hidden account-card-hover"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.4 }}
                        >
                            <div className="list-group list-group-flush border-0">
                                <button 
                                    className={`list-group-item list-group-item-action p-4 border-0 account-sidebar-btn d-flex align-items-center gap-3 ${activeTab === 'orders' ? 'fw-bold active' : 'text-muted'}`}
                                    style={{ backgroundColor: 'transparent' }}
                                    onClick={() => setActiveTab('orders')}
                                >
                                    <Package size={20} /> My Orders
                                </button>
                                <button 
                                    className={`list-group-item list-group-item-action p-4 border-0 account-sidebar-btn d-flex align-items-center gap-3 ${activeTab === 'profile' ? 'fw-bold active' : 'text-muted'}`}
                                    style={{ backgroundColor: 'transparent' }}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <User size={20} /> Account Details
                                </button>
                                <button 
                                    className="list-group-item list-group-item-action p-4 border-0 text-danger account-sidebar-btn d-flex align-items-center gap-3"
                                    style={{ backgroundColor: 'transparent' }}
                                    onClick={handleLogout}
                                >
                                    <LogOut size={20} /> Logout
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Main Content */}
                    <motion.div 
                        className="col-lg-9"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.4 }}
                    >
                        <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5 min-vh-50 account-card-hover">
                            <AnimatePresence mode="wait">
                            {activeTab === 'orders' && (
                                <motion.div
                                    key="orders"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <h4 className="fw-bold mb-4 text-dark" style={{ fontFamily: 'var(--font-heading)' }}>Order History</h4>
                                    {loading ? (
                                        <p className="text-muted">Loading orders...</p>
                                    ) : orders.length === 0 ? (
                                        <div className="text-center py-5 rounded-4 border bg-light">
                                            <Package size={48} style={{ color: 'var(--clr-gold-theme)' }} className="mb-3" />
                                            <h5 className="text-dark">No orders yet</h5>
                                            <p className="text-muted">You haven't placed any orders.</p>
                                            <Link to="/shop" className="btn px-4 py-2 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: '#000' }}>Start Shopping</Link>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table align-middle luxury-table">
                                                <thead>
                                                    <tr>
                                                        <th>Order ID</th>
                                                        <th>Date</th>
                                                        <th>Status</th>
                                                        <th>Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {orders.map((order, index) => (
                                                        <motion.tr 
                                                            key={order.id}
                                                            className="table-row-hover"
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: index * 0.05 }}
                                                        >
                                                            <td>#{order.id.slice(-6)}</td>
                                                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                                            <td>
                                                                <span className={`badge bg-${order.status === 'Pending' ? 'warning' : order.status === 'Shipped' ? 'info' : 'success'}`}>
                                                                    {order.status || 'Pending'}
                                                                </span>
                                                            </td>
                                                            <td className="fw-bold">₹{order.total.toFixed(2)}</td>
                                                        </motion.tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                                <motion.div
                                    key="profile"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <h4 className="fw-bold mb-4 text-dark" style={{ fontFamily: 'var(--font-heading)' }}>Account Details</h4>
                                    <div className="row g-4">
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Email Address</label>
                                            <input type="email" className="form-control text-white" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: 'var(--border-white-soft)' }} value={currentUser.email} readOnly disabled />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Account Created</label>
                                            <input type="text" className="form-control text-white" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: 'var(--border-white-soft)' }} value={new Date(currentUser.metadata.creationTime).toLocaleDateString()} readOnly disabled />
                                            <div className="p-4 rounded-4 border bg-light h-100">
                                                <h6 className="text-muted mb-3 text-uppercase" style={{ letterSpacing: '1px', fontSize: '0.85rem' }}>Personal Information</h6>
                                                <p className="mb-1 text-dark"><strong className="text-dark">Name:</strong> {currentUser.displayName || 'Not provided'}</p>
                                                <p className="mb-0 text-dark"><strong className="text-dark">Email:</strong> {currentUser.email}</p>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="p-4 rounded-4 border bg-light h-100">
                                                <h6 className="text-muted mb-3 text-uppercase" style={{ letterSpacing: '1px', fontSize: '0.85rem' }}>Account Status</h6>
                                                <p className="mb-1 text-dark"><strong className="text-dark">Role:</strong> <span className="badge bg-secondary ms-2">{userRole || 'Customer'}</span></p>
                                                <p className="mb-0 text-dark"><strong className="text-dark">Verified:</strong> {currentUser.emailVerified ? <span className="text-success ms-2">Yes</span> : <span className="text-warning ms-2">No</span>}</p>
                                            </div>
                                        </div>
                                        <div className="col-12 mt-4">
                                            <div className="alert border-0 rounded-4 p-4 d-flex align-items-center gap-3" style={{ backgroundColor: 'rgba(204, 164, 80, 0.05)', border: '1px solid rgba(204, 164, 80, 0.2)' }}>
                                                <MapPin size={24} style={{ color: 'var(--clr-gold-theme)' }} />
                                                <div>
                                                    <h6 className="fw-bold mb-1 text-dark">Shipping Addresses</h6>
                                                    <p className="mb-0 small text-muted">Addresses are currently collected dynamically during checkout.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default Account;
