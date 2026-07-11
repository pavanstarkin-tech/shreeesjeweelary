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
            className="page-padding-top"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            <style>{`
                .cart-row-hover { transition: all 0.3s ease; border-bottom: 1px solid #dee2e6; }
                .cart-row-hover:hover { background-color: #f8f9fa; transform: translateY(-2px); box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
                .btn-luxury { transition: all 0.3s ease; position: relative; overflow: hidden; }
                .btn-luxury:hover { transform: translateY(-3px); box-shadow: 0 5px 15px rgba(204, 164, 80, 0.4); }
                .btn-luxury::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); transition: all 0.5s ease; }
                .btn-luxury:hover::after { left: 100%; }
                .btn-remove-hover { transition: all 0.2s ease; background: transparent; border: 1px solid rgba(220,53,69,0.3); color: #dc3545; }
                .btn-remove-hover:hover { background-color: #dc3545 !important; color: #fff !important; transform: scale(1.1); border-color: #dc3545; }
                
                /* Table Overrides */
                .luxury-table { color: #212529; }
                .luxury-table thead th { background-color: var(--clr-gold-theme) !important; color: #000 !important; border-bottom: none !important; font-family: var(--font-heading); text-transform: uppercase; font-weight: 700; letter-spacing: 1px; }
                .luxury-table td { border-color: #dee2e6 !important; color: #6c757d; }
            `}</style>
            {/* == Page Content Wrapper Start == */}
            <div id="page-content-wrapper" className="py-5 bg-white min-vh-100">
                <div className="container">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-5">
                            <h3 className="mb-4 text-dark">Your cart is currently empty.</h3>
                            <Link to="/shop" className="btn px-5 py-3 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: '#000' }}>
                                Return to Shop
                            </Link>
                        </div>
                    ) : (
                        <div className="row g-5">
                            <div className="col-lg-8">
                                <div className="cart-table table-responsive rounded-4 p-3 bg-white shadow-sm border">
                                    <table className="table align-middle mb-0 luxury-table">
                                        <thead>
                                            <tr>
                                                <th className="py-3 px-4 text-start">Product</th>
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
                                                    <td className="p-4 border-0">
                                                        <div className="d-flex align-items-center">
                                                            <div style={{ marginRight: '20px' }}>
                                                                <img 
                                                                    src={item.images?.showcase} 
                                                                    alt={item.name} 
                                                                    className="rounded-3" 
                                                                    style={{ width: '80px', height: '80px', objectFit: 'cover', background: '#f8f9fa' }}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-dark fw-bold d-block mb-1 fs-5">
                                                                    {item.name}
                                                                </div>
                                                                <div className="text-muted small">{item.category}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold text-dark">₹{item.price}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center rounded-pill px-3 py-1 border bg-light" style={{ width: 'fit-content' }}>
                                                            <button 
                                                                className="btn btn-sm btn-link p-0 text-decoration-none" style={{ color: 'var(--clr-gold-theme)' }}
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                disabled={item.quantity <= 1}
                                                            >
                                                                <Minus size={14} />
                                                            </button>
                                                            <span className="mx-3 fw-bold text-dark">{item.quantity}</span>
                                                            <button 
                                                                className="btn btn-sm btn-link p-0 text-decoration-none" style={{ color: 'var(--clr-gold-theme)' }}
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
                                                            className="btn btn-sm rounded-circle btn-remove-hover d-flex align-items-center justify-content-center mx-auto"
                                                            style={{ width: '32px', height: '32px', padding: 0 }}
                                                            onClick={() => removeFromCart(item.id)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="col-lg-4">
                                <div className="bg-white rounded-4 p-4 p-md-5 shadow-sm border">
                                    <h4 className="fw-bold mb-4 text-dark" style={{ fontFamily: 'var(--font-heading)' }}>Cart Totals</h4>
                                    
                                    <div className="d-flex justify-content-between mb-3">
                                        <span className="text-muted">Subtotal</span>
                                        <span className="fw-bold text-dark">₹{cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-4 pb-4 border-bottom">
                                        <span className="text-muted">Shipping</span>
                                        <span className="fw-bold" style={{ color: 'var(--clr-gold-theme)' }}>Complimentary</span>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between mb-5">
                                        <span className="fw-bold fs-5 text-dark">Total</span>
                                        <span className="fw-bold fs-5 text-dark">₹{cartTotal.toFixed(2)}</span>
                                    </div>

                                    <button 
                                        onClick={() => navigate('/checkout')}
                                        className="btn w-100 py-3 rounded-pill fw-bold btn-luxury d-flex align-items-center justify-content-center"
                                        style={{ background: 'var(--grad-gold)', color: '#000', gap: '10px' }}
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
