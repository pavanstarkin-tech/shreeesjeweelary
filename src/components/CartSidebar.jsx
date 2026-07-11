import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CartSidebar = () => {
    const { 
        cartItems, 
        removeFromCart, 
        updateQuantity, 
        cartTotal, 
        isCartOpen, 
        setIsCartOpen 
    } = useCart();
    const navigate = useNavigate();

    // Disable background scroll when cart is open
    useEffect(() => {
        if (isCartOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isCartOpen]);

    const handleCheckout = () => {
        setIsCartOpen(false);
        navigate('/checkout');
    };

    const handleViewCart = () => {
        setIsCartOpen(false);
        navigate('/cart');
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        className="cart-sidebar-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                    />

                    {/* Sidebar panel */}
                    <motion.div 
                        className="cart-sidebar-panel"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
                    >
                        <style>{`
                            .cart-sidebar-backdrop {
                                position: fixed;
                                top: 0;
                                left: 0;
                                width: 100vw;
                                height: 100vh;
                                background-color: rgba(0, 0, 0, 0.6);
                                backdrop-filter: blur(4px);
                                z-index: 9999;
                            }
                            .cart-sidebar-panel {
                                position: fixed;
                                top: 0;
                                right: 0;
                                width: 100%;
                                max-width: 500px;
                                height: 100vh;
                                background-color: #ffffff;
                                box-shadow: -10px 0 30px rgba(0, 0, 0, 0.15);
                                display: flex;
                                flex-direction: column;
                                z-index: 10000;
                                font-family: 'Inter', sans-serif;
                            }
                            .cart-sidebar-header {
                                padding: 24px;
                                border-bottom: 1px solid #f1f5f9;
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                background: #1a1a1a;
                                color: #ffffff;
                            }
                            .cart-sidebar-header h3 {
                                margin: 0;
                                font-size: 1.65rem;
                                font-family: 'Playfair Display', serif;
                                font-weight: 600;
                                letter-spacing: 0.5px;
                                display: flex;
                                align-items: center;
                                gap: 10px;
                                color: #ffffff !important;
                            }
                            .cart-sidebar-close-btn {
                                background: transparent;
                                border: none;
                                color: #ffffff;
                                cursor: pointer;
                                padding: 4px;
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                transition: all 0.2s ease;
                            }
                            .cart-sidebar-close-btn:hover {
                                background-color: rgba(255, 255, 255, 0.1);
                                transform: rotate(90deg);
                            }
                            .cart-sidebar-items-container {
                                flex: 1;
                                overflow-y: auto;
                                padding: 20px;
                                display: flex;
                                flex-direction: column;
                                gap: 16px;
                            }
                            .cart-sidebar-items-grid {
                                display: grid;
                                grid-template-columns: repeat(3, 1fr);
                                gap: 12px;
                                align-content: start;
                            }
                            /* Custom scrollbar */
                            .cart-sidebar-items-container::-webkit-scrollbar {
                                width: 6px;
                            }
                            .cart-sidebar-items-container::-webkit-scrollbar-track {
                                background: #f8fafc;
                            }
                            .cart-sidebar-items-container::-webkit-scrollbar-thumb {
                                background: #cbd5e1;
                                border-radius: 3px;
                            }
                            .cart-sidebar-item {
                                display: flex;
                                flex-direction: column;
                                gap: 8px;
                                padding: 8px;
                                border: 1px solid transparent;
                                border-radius: 8px;
                                align-items: stretch;
                                transition: all 0.3s ease;
                                cursor: pointer;
                                background-color: #ffffff;
                            }
                            .cart-sidebar-item:hover {
                                transform: translateY(-4px);
                                box-shadow: 0 10px 20px rgba(0,0,0,0.08);
                                border-color: #e2e8f0;
                            }
                            .cart-sidebar-item-img-wrap {
                                width: 100%;
                                height: 90px;
                                border-radius: 6px;
                                overflow: hidden;
                                background-color: #f8fafc;
                                border: 1px solid #e2e8f0;
                                flex-shrink: 0;
                            }
                            .cart-sidebar-item-img {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                transition: transform 0.4s ease;
                            }
                            .cart-sidebar-item:hover .cart-sidebar-item-img {
                                transform: scale(1.1);
                            }
                            .cart-sidebar-item-details {
                                flex: 1;
                                display: flex;
                                flex-direction: column;
                                gap: 4px;
                            }
                            .cart-sidebar-item-name {
                                font-weight: 600;
                                font-size: 0.9rem;
                                color: #1e293b;
                                line-height: 1.2;
                                margin: 0;
                                font-family: 'Playfair Display', serif;
                            }
                            .cart-sidebar-item-cat {
                                font-size: 0.75rem;
                                color: #64748b;
                                text-transform: uppercase;
                                letter-spacing: 0.5px;
                            }
                            .cart-sidebar-item-price {
                                font-weight: 700;
                                color: var(--clr-gold-theme, #dfaa43);
                                font-size: 0.95rem;
                                margin-top: 2px;
                            }
                            .cart-sidebar-item-actions {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                margin-top: auto;
                            }
                            .cart-sidebar-qty-selector {
                                display: flex;
                                align-items: center;
                                border: 1px solid #e2e8f0;
                                border-radius: 9999px;
                                padding: 2px 6px;
                                background-color: #f8fafc;
                            }
                            .cart-sidebar-qty-btn {
                                background: transparent;
                                border: none;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                color: #64748b;
                                cursor: pointer;
                                padding: 2px;
                                transition: color 0.2s;
                            }
                            .cart-sidebar-qty-btn:hover:not(:disabled) {
                                color: var(--clr-gold-theme, #dfaa43);
                            }
                            .cart-sidebar-qty-btn:disabled {
                                opacity: 0.3;
                                cursor: not-allowed;
                            }
                            .cart-sidebar-qty-value {
                                font-size: 0.85rem;
                                font-weight: 600;
                                color: #1e293b;
                                min-width: 18px;
                                text-align: center;
                            }
                            .cart-sidebar-remove-btn {
                                background: transparent;
                                border: none;
                                color: #94a3b8;
                                cursor: pointer;
                                padding: 8px;
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                transition: all 0.2s;
                            }
                            .cart-sidebar-remove-btn:hover {
                                color: #ef4444;
                                background-color: #fee2e2;
                            }
                            .cart-sidebar-empty {
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                justify-content: center;
                                height: 100%;
                                text-align: center;
                                padding: 48px 24px;
                                color: #64748b;
                                gap: 20px;
                            }
                            .cart-sidebar-empty-icon {
                                background: #f8fafc;
                                color: #cbd5e1;
                                padding: 28px;
                                border-radius: 50%;
                                display: inline-flex;
                                align-items: center;
                                justify-content: center;
                            }
                            .cart-sidebar-empty h4 {
                                font-family: 'Playfair Display', serif;
                                color: #1e293b;
                                font-size: 1.6rem;
                                margin: 0;
                            }
                            .cart-sidebar-empty p {
                                font-size: 1.15rem;
                                margin: 0;
                                max-width: 320px;
                                line-height: 1.5;
                            }
                            .cart-sidebar-shop-btn {
                                margin-top: 10px;
                                padding: 14px 36px;
                                border-radius: 9999px;
                                background: var(--grad-gold, linear-gradient(135deg, #dfaa43 0%, #cca450 100%));
                                color: #000;
                                font-weight: 600;
                                text-decoration: none;
                                font-size: 1.15rem;
                                transition: all 0.3s ease;
                                border: none;
                                cursor: pointer;
                            }
                            .cart-sidebar-shop-btn:hover {
                                transform: translateY(-2px);
                                box-shadow: 0 4px 12px rgba(223, 170, 67, 0.3);
                                color: #000;
                            }
                            .cart-sidebar-footer {
                                padding: 24px;
                                border-top: 1px solid #f1f5f9;
                                background-color: #fafafa;
                                display: flex;
                                flex-direction: column;
                                gap: 16px;
                            }
                            .cart-sidebar-totals {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                font-size: 1.5rem;
                            }
                            .cart-sidebar-totals-label {
                                font-weight: 500;
                                color: #64748b;
                            }
                            .cart-sidebar-totals-val {
                                font-weight: 700;
                                color: #1e293b;
                            }
                            .cart-sidebar-checkout-btn {
                                width: 100%;
                                padding: 20px;
                                border-radius: 9999px;
                                background: var(--grad-gold, linear-gradient(135deg, #dfaa43 0%, #cca450 100%));
                                color: #000000;
                                font-weight: 700;
                                border: none;
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                gap: 10px;
                                font-size: 1.3rem;
                                transition: all 0.3s ease;
                                text-transform: uppercase;
                                letter-spacing: 0.5px;
                            }
                            .cart-sidebar-checkout-btn:hover {
                                transform: translateY(-2px);
                                box-shadow: 0 5px 15px rgba(223, 170, 67, 0.4);
                            }
                            .cart-sidebar-view-btn {
                                width: 100%;
                                background: transparent;
                                border: 1px solid #e2e8f0;
                                padding: 16px;
                                border-radius: 9999px;
                                color: #475569;
                                font-weight: 600;
                                font-size: 1.15rem;
                                cursor: pointer;
                                transition: all 0.2s;
                                text-align: center;
                            }
                            .cart-sidebar-view-btn:hover {
                                background-color: #f1f5f9;
                                color: #1e293b;
                                border-color: #cbd5e1;
                            }
                        `}</style>

                        {/* Sidebar Header */}
                        <div className="cart-sidebar-header">
                            <h3>
                                <ShoppingBag size={26} style={{ color: '#dfaa43' }} /> 
                                SHOPPING BAG ({cartItems.length})
                            </h3>
                            <button 
                                className="cart-sidebar-close-btn"
                                onClick={() => setIsCartOpen(false)}
                                aria-label="Close cart"
                            >
                                <X size={26} />
                            </button>
                        </div>

                        {/* Sidebar Items */}
                        <div className={`cart-sidebar-items-container ${cartItems.length > 0 ? 'cart-sidebar-items-grid' : ''}`}>
                            {cartItems.length === 0 ? (
                                <div className="cart-sidebar-empty">
                                    <div className="cart-sidebar-empty-icon">
                                        <ShoppingBag size={64} />
                                    </div>
                                    <h4>Your bag is empty</h4>
                                    <p>Add some beautiful handcrafted jewelry pieces to your collection.</p>
                                    <button 
                                        className="cart-sidebar-shop-btn"
                                        onClick={() => {
                                            setIsCartOpen(false);
                                            navigate('/shop');
                                        }}
                                    >
                                        Explore Collections
                                    </button>
                                </div>
                            ) : (
                                cartItems.map((item) => (
                                    <div key={item.id} className="cart-sidebar-item">
                                        <div className="cart-sidebar-item-img-wrap">
                                            <img 
                                                src={item.image || item.images?.showcase} 
                                                alt={item.name} 
                                                className="cart-sidebar-item-img"
                                            />
                                        </div>
                                        <div className="cart-sidebar-item-details">
                                            <h4 className="cart-sidebar-item-name">{item.name}</h4>
                                            <span className="cart-sidebar-item-cat">{item.category}</span>
                                            <span className="cart-sidebar-item-price">
                                                ₹{typeof item.price === 'number' ? item.price.toLocaleString('en-IN') : item.price}
                                            </span>
                                            
                                            <div className="cart-sidebar-item-actions">
                                                {/* Qty selectors */}
                                                <div className="cart-sidebar-qty-selector">
                                                    <button 
                                                        className="cart-sidebar-qty-btn"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="cart-sidebar-qty-value">{item.quantity}</span>
                                                    <button 
                                                        className="cart-sidebar-qty-btn"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>

                                                {/* Remove button */}
                                                <button 
                                                    className="cart-sidebar-remove-btn"
                                                    onClick={() => removeFromCart(item.id)}
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Sidebar Footer */}
                        {cartItems.length > 0 && (
                            <div className="cart-sidebar-footer">
                                <div className="cart-sidebar-totals">
                                    <span className="cart-sidebar-totals-label">Subtotal</span>
                                    <span className="cart-sidebar-totals-val">
                                        ₹{cartTotal.toLocaleString('en-IN')}
                                    </span>
                                </div>
                                <button 
                                    className="cart-sidebar-checkout-btn"
                                    onClick={handleCheckout}
                                >
                                    Proceed To Checkout <ArrowRight size={22} />
                                </button>
                                <button 
                                    className="cart-sidebar-view-btn"
                                    onClick={handleViewCart}
                                >
                                    View Shopping Bag
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartSidebar;
