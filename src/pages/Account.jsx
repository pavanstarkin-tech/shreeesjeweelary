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
            className="py-5 bg-light min-vh-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            <style>{`
                .account-sidebar-btn { transition: all 0.2s ease; }
                .account-sidebar-btn:hover:not(.active) { background-color: #f8f9fa; transform: translateX(5px); }
                .account-card-hover { transition: all 0.3s ease; }
                .account-card-hover:hover { transform: translateY(-3px); box-shadow: 0 15px 30px rgba(0,0,0,0.05) !important; }
                .table-row-hover { transition: all 0.2s ease; }
                .table-row-hover:hover { background-color: #fdfbf7 !important; transform: scale(1.01); box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
                .badge-admin-hover { transition: all 0.2s ease; }
                .badge-admin-hover:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(220,53,69,0.3); }
            `}</style>
            <div className="container">
                <div className="row g-4">
                    {/* Sidebar */}
                    <div className="col-lg-3">
                        <div className="bg-white rounded-4 shadow-sm p-4 text-center mb-4">
                            <div className="bg-light rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '80px', height: '80px' }}>
                                <User size={40} className="text-muted" />
                            </div>
                            <h5 className="fw-bold mb-1">{currentUser.displayName || 'Customer'}</h5>
                            <p className="text-muted small mb-3">{currentUser.email}</p>
                            {userRole === 'admin' && (
                                <Link to="/admin" className="badge bg-danger text-decoration-none mb-3 d-inline-block px-3 py-2 badge-admin-hover">
                                    Admin Panel Access
                                </Link>
                            )}
                        </motion.div>

                        <motion.div 
                            className="bg-white rounded-4 shadow-sm overflow-hidden account-card-hover"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.4 }}
                        >
                            <div className="list-group list-group-flush border-0">
                                <button 
                                    className={`list-group-item list-group-item-action p-4 border-0 account-sidebar-btn d-flex align-items-center gap-3 ${activeTab === 'orders' ? 'fw-bold active' : 'text-muted'}`}
                                    style={{ backgroundColor: activeTab === 'orders' ? '#fdfbf7' : 'transparent', color: activeTab === 'orders' ? '#000' : '' }}
                                    onClick={() => setActiveTab('orders')}
                                >
                                    <Package size={20} /> My Orders
                                </button>
                                <button 
                                    className={`list-group-item list-group-item-action p-4 border-0 account-sidebar-btn d-flex align-items-center gap-3 ${activeTab === 'profile' ? 'fw-bold active' : 'text-muted'}`}
                                    style={{ backgroundColor: activeTab === 'profile' ? '#fdfbf7' : 'transparent', color: activeTab === 'profile' ? '#000' : '' }}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <User size={20} /> Account Details
                                </button>
                                <button 
                                    className="list-group-item list-group-item-action p-4 border-0 text-danger account-sidebar-btn d-flex align-items-center gap-3"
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
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 min-vh-50 account-card-hover">
                            <AnimatePresence mode="wait">
                            {activeTab === 'orders' && (
                                <motion.div
                                    key="orders"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <h4 className="fw-bold mb-4">Order History</h4>
                                    {loading ? (
                                        <p>Loading orders...</p>
                                    ) : orders.length === 0 ? (
                                        <div className="text-center py-5 bg-light rounded-4">
                                            <Package size={48} className="text-muted mb-3" />
                                            <h5>No orders yet</h5>
                                            <p className="text-muted">You haven't placed any orders.</p>
                                            <Link to="/shop" className="btn btn-outline-dark rounded-pill px-4">Start Shopping</Link>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table align-middle">
                                                <thead className="table-light">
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

                            {activeTab === 'profile' && (
                                <motion.div
                                    key="profile"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <h4 className="fw-bold mb-4">Account Details</h4>
                                    <div className="row g-4">
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Email Address</label>
                                            <input type="email" className="form-control bg-light" value={currentUser.email} readOnly disabled />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label text-muted small">Account Created</label>
                                            <input type="text" className="form-control bg-light" value={new Date(currentUser.metadata.creationTime).toLocaleDateString()} readOnly disabled />
                                        </div>
                                        <div className="col-12 mt-4">
                                            <div className="alert alert-info border-0 bg-light text-dark rounded-4 p-4">
                                                <h6 className="fw-bold mb-2"><MapPin size={18} className="me-2 d-inline" /> Shipping Addresses</h6>
                                                <p className="mb-0 small text-muted">Addresses are currently collected dynamically during checkout.</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default Account;
