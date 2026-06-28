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
                .cart-row-hover { transition: all 0.3s ease; border-bottom: var(--border-white-soft); }
                .cart-row-hover:hover { background-color: var(--clr-charcoal); transform: translateY(-2px); box-shadow: var(--shadow-luxury); }
                .btn-luxury { transition: all 0.3s ease; position: relative; overflow: hidden; }
                .btn-luxury:hover { transform: translateY(-3px); box-shadow: var(--shadow-gold); }
                .btn-luxury::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); transition: all 0.5s ease; }
                .btn-luxury:hover::after { left: 100%; }
                .btn-remove-hover { transition: all 0.2s ease; background: transparent; border: 1px solid rgba(220,53,69,0.3); color: #dc3545; }
                .btn-remove-hover:hover { background-color: #dc3545 !important; color: #fff !important; transform: scale(1.1); border-color: #dc3545; }
                
                /* Table Overrides */
                .luxury-table { color: var(--clr-white); }
                .luxury-table thead th { background-color: transparent !important; color: var(--clr-gold-theme) !important; border-bottom: var(--border-gold-soft) !important; font-family: var(--font-heading); text-transform: uppercase; font-weight: 500; letter-spacing: 1px; }
                .luxury-table td { border-color: var(--border-white-soft) !important; color: var(--clr-gray-light); }
            `}</style>
            {/* == Page Title Area Start == */}
            <div id="page-title-area" className="py-5 bg-luxury-dark text-center border-bottom" style={{ borderColor: 'var(--border-white-soft)' }}>
                <div className="container">
                    <h1 className="fw-bold mb-2 text-white" style={{ fontFamily: 'var(--font-heading)' }}>Shopping Cart</h1>
                    <ul className="breadcrumb justify-content-center m-0">
                        <li className="breadcrumb-item"><Link to="/" className="text-muted text-decoration-none">Home</Link></li>
                        <li className="breadcrumb-item"><Link to="/shop" className="text-muted text-decoration-none">Shop</Link></li>
                        <li className="breadcrumb-item active text-gold" style={{ color: 'var(--clr-gold-theme)' }}>Cart</li>
                    </ul>
                </div>
            </div>
            {/* == Page Title Area End == */}

            {/* == Page Content Wrapper Start == */}
            <div id="page-content-wrapper" className="py-5 bg-luxury-dark min-vh-100">
                <div className="container">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-5">
                            <h3 className="mb-4 text-white">Your cart is currently empty.</h3>
                            <Link to="/shop" className="btn px-5 py-3 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: '#000' }}>
                                Return to Shop
                            </Link>
                        </div>
                    ) : (
                        <div className="row g-5">
                            <div className="col-lg-8">
                                <div className="cart-table table-responsive rounded-4 p-3 bg-charcoal shadow-luxury" style={{ border: 'var(--border-white-soft)' }}>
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
                                                            <Link to={`/product`} className="text-white fw-bold text-decoration-none d-block mb-1 fs-5">
                                                                {item.name}
                                                            </Link>
                                                            <div className="text-muted small" style={{ color: 'var(--clr-gold-theme) !important' }}>{item.category}</div>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold" style={{ color: '#e2e8f0' }}>₹{item.price}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center rounded-pill px-3 py-1" style={{ width: 'fit-content', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
                                                            <button 
                                                                className="btn btn-sm btn-link p-0 text-decoration-none" style={{ color: 'var(--clr-gold-theme)' }}
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                disabled={item.quantity <= 1}
                                                            >
                                                                <Minus size={14} />
                                                            </button>
                                                            <span className="mx-3 fw-bold text-white">{item.quantity}</span>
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
                                <div className="bg-charcoal rounded-4 p-4 p-md-5 shadow-luxury" style={{ border: 'var(--border-white-soft)' }}>
                                    <h4 className="fw-bold mb-4 text-white" style={{ fontFamily: 'var(--font-heading)' }}>Cart Totals</h4>
                                    
                                    <div className="d-flex justify-content-between mb-3">
                                        <span className="text-muted">Subtotal</span>
                                        <span className="fw-bold text-white">₹{cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-4 pb-4" style={{ borderBottom: 'var(--border-white-soft)' }}>
                                        <span className="text-muted">Shipping</span>
                                        <span className="fw-bold" style={{ color: 'var(--clr-gold-theme)' }}>Complimentary</span>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between mb-5">
                                        <span className="fw-bold fs-5 text-white">Total</span>
                                        <span className="fw-bold fs-5 text-white">₹{cartTotal.toFixed(2)}</span>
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
