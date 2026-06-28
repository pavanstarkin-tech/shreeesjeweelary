import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Cart = () => {
    const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
    const navigate = useNavigate();

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            <style>{`
                .cart-row-hover { transition: all 0.3s ease; }
                .cart-row-hover:hover { background-color: #fdfbf7; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
                .btn-luxury { transition: all 0.3s ease; position: relative; overflow: hidden; }
                .btn-luxury:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(207, 168, 95, 0.3); }
                .btn-luxury::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); transition: all 0.5s ease; }
                .btn-luxury:hover::after { left: 100%; }
                .btn-remove-hover { transition: all 0.2s ease; }
                .btn-remove-hover:hover { background-color: #ffeef0 !important; color: #dc3545 !important; transform: scale(1.1); }
            `}</style>
            {/* == Page Title Area Start == */}
            <div id="page-title-area" className="py-5 bg-light text-center">
                <div className="container">
                    <h1 className="fw-bold mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Shopping Cart</h1>
                    <ul className="breadcrumb justify-content-center m-0">
                        <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                        <li className="breadcrumb-item"><Link to="/shop">Shop</Link></li>
                        <li className="breadcrumb-item active">Cart</li>
                    </ul>
                </div>
            </div>
            {/* == Page Title Area End == */}

            {/* == Page Content Wrapper Start == */}
            <div id="page-content-wrapper" className="py-5">
                <div className="container">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-5">
                            <h3 className="mb-4 text-muted">Your cart is currently empty.</h3>
                            <Link to="/shop" className="btn px-5 py-3 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: '#000' }}>
                                Return to Shop
                            </Link>
                        </div>
                    ) : (
                        <div className="row g-5">
                            <div className="col-lg-8">
                                <div className="cart-table table-responsive shadow-sm rounded-4">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th className="py-3 px-4">Product</th>
                                                <th className="py-3">Price</th>
                                                <th className="py-3">Quantity</th>
                                                <th className="py-3">Total</th>
                                                <th className="py-3 text-center">Remove</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cartItems.map((item, index) => (
                                                <motion.tr 
                                                    key={item.id} 
                                                    className="cart-row-hover"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.1 }}
                                                >
                                                    <td className="p-4 d-flex align-items-center gap-3 border-0">
                                                        <Link to={`/product`}>
                                                            <img 
                                                                src={item.images?.showcase} 
                                                                alt={item.name} 
                                                                className="rounded-3" 
                                                                style={{ width: '80px', height: '80px', objectFit: 'cover', background: '#f8f9fa' }}
                                                            />
                                                        </Link>
                                                        <div>
                                                            <Link to={`/product`} className="text-dark fw-bold text-decoration-none">
                                                                {item.name}
                                                            </Link>
                                                            <div className="text-muted small">{item.category}</div>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold text-muted">₹{item.price}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center border rounded-pill px-3 py-1" style={{ width: 'fit-content' }}>
                                                            <button 
                                                                className="btn btn-sm btn-link text-dark p-0 text-decoration-none"
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                disabled={item.quantity <= 1}
                                                            >
                                                                <Minus size={14} />
                                                            </button>
                                                            <span className="mx-3 fw-bold">{item.quantity}</span>
                                                            <button 
                                                                className="btn btn-sm btn-link text-dark p-0 text-decoration-none"
                                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            >
                                                                <Plus size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold" style={{ color: 'var(--clr-gold-theme)' }}>
                                                        ₹{(item.price * item.quantity).toFixed(2)}
                                                    </td>
                                                    <td className="text-center border-0">
                                                        <button 
                                                            className="btn btn-sm btn-light rounded-circle text-danger btn-remove-hover"
                                                            onClick={() => removeFromCart(item.id)}
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="col-lg-4">
                                <div className="bg-light rounded-4 p-4 p-md-5 shadow-sm">
                                    <h4 className="fw-bold mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Cart Totals</h4>
                                    
                                    <div className="d-flex justify-content-between mb-3">
                                        <span className="text-muted">Subtotal</span>
                                        <span className="fw-bold">₹{cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-4 pb-4 border-bottom">
                                        <span className="text-muted">Shipping</span>
                                        <span className="text-success fw-bold">Free</span>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between mb-5">
                                        <span className="fw-bold fs-5">Total</span>
                                        <span className="fw-bold fs-5 text-dark">₹{cartTotal.toFixed(2)}</span>
                                    </div>

                                    <button 
                                        onClick={() => navigate('/checkout')}
                                        className="btn w-100 py-3 rounded-pill fw-bold btn-luxury d-flex align-items-center justify-content-center gap-2"
                                        style={{ background: 'var(--grad-gold)', color: '#000' }}
                                    >
                                        Proceed To Checkout <ArrowRight size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* == Page Content Wrapper End == */}
        </motion.div>
    );
};

export default Cart;
