import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { ref, set, push } from 'firebase/database';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ShieldCheck, Loader2 } from 'lucide-react';

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const Checkout = () => {
    const { cartItems, cartTotal, clearCart } = useCart();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [billingDetails, setBillingDetails] = useState({
        firstName: '', lastName: '', email: currentUser?.email || '',
        phone: '', address: '', city: '', state: '', zip: ''
    });

    useEffect(() => {
        if (!currentUser) {
            navigate('/login?redirect=checkout');
        }
    }, [currentUser, navigate]);

    if (orderPlaced) {
        return (
            <motion.div 
                className="py-5 text-center bg-light" 
                style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            >
                <div className="container">
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                        className="d-inline-flex align-items-center justify-content-center bg-success text-white rounded-circle mb-4 shadow-lg" 
                        style={{ width: '90px', height: '90px' }}
                    >
                        <CheckCircle size={50} />
                    </motion.div>
                    <motion.h2 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="fw-bold mb-3" style={{ fontFamily: 'var(--font-heading)' }}
                    >
                        Order Placed Successfully!
                    </motion.h2>
                    <motion.p 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-muted mb-5 fs-5"
                    >
                        Thank you for shopping with Shree Satyanarayan Jewellers.<br/>Your order is being processed securely.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Link to="/account" className="btn px-5 py-3 rounded-pill fw-bold me-3 shadow-sm" style={{ background: 'var(--grad-gold)', color: '#000', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='translateY(-2px)'} onMouseOut={e => e.currentTarget.style.transform='translateY(0)'}>View My Orders</Link>
                        <Link to="/shop" className="btn btn-outline-dark px-5 py-3 rounded-pill fw-bold shadow-sm" style={{ transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='translateY(-2px)'} onMouseOut={e => e.currentTarget.style.transform='translateY(0)'}>Continue Shopping</Link>
                    </motion.div>
                </div>
            </motion.div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="text-center py-5">
                <h3 className="mb-4 text-muted">Your cart is empty.</h3>
                <Link to="/shop" className="btn px-5 py-3 rounded-pill fw-bold" style={{ background: 'var(--grad-gold)', color: '#000' }}>Return to Shop</Link>
            </div>
        );
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
            alert("Failed to load Razorpay SDK. Please check your internet connection.");
            setLoading(false);
            return;
        }

        // Razorpay Credentials:
        // Key ID: rzp_live_StBUehIpeULYuL
        // Key Secret: M76UWnmNsVE7hU5QrkriZuor
        const options = {
            key: 'rzp_live_StBUehIpeULYuL',
            amount: Math.round(cartTotal * 100), // in paise (e.g. ₹1 = 100 paise)
            currency: 'INR',
            name: 'Shree Satyanarayan Jewellers',
            description: 'Luxury Jewelry Purchase',
            image: 'https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png',
            prefill: {
                name: `${billingDetails.firstName} ${billingDetails.lastName}`,
                email: currentUser?.email || '',
                contact: billingDetails.phone
            },
            handler: async function (response) {
                // Payment was successful! Now store order in database.
                try {
                    const orderRef = push(ref(db, 'orders'));
                    const orderData = {
                        userId: currentUser.uid,
                        customerEmail: currentUser.email,
                        billingDetails,
                        items: cartItems,
                        total: cartTotal,
                        status: 'Paid',
                        paymentId: response.razorpay_payment_id,
                        createdAt: new Date().toISOString()
                    };

                    await set(orderRef, orderData);
                    clearCart();
                    setOrderPlaced(true);
                } catch (error) {
                    console.error("Error storing order after payment:", error);
                    alert("Payment succeeded, but recording your order failed. Please contact support with Payment ID: " + response.razorpay_payment_id);
                } finally {
                    setLoading(false);
                }
            },
            theme: {
                color: '#dfaa43'
            },
            modal: {
                ondismiss: function () {
                    setLoading(false);
                }
            }
        };

        try {
            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            console.error("Error initializing Razorpay:", err);
            alert("Failed to open Razorpay checkout modal.");
            setLoading(false);
        }
    };

    return (
        <motion.div 
            className="py-5 bg-white min-vh-100 page-padding-top"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            <style>{`
                .form-control {
                    background-color: #ffffff;
                    border: 1px solid #ced4da;
                    color: #212529;
                    font-size: 1.45rem;
                    padding: 16px 24px;
                    border-radius: 12px;
                }
                .form-control:focus {
                    background-color: #ffffff;
                    border-color: #cfa85f;
                    box-shadow: 0 0 0 0.25rem rgba(207, 168, 95, 0.25);
                    color: #212529;
                }
                .form-label {
                    color: #1a1a1a;
                    font-weight: 600;
                    font-size: 1.35rem;
                    margin-bottom: 12px;
                }
                .checkout-title {
                    font-size: 3.2rem;
                }
                .checkout-section-title {
                    font-size: 2.1rem;
                    font-family: var(--font-heading);
                    font-weight: 700;
                }
                .summary-product-name {
                    font-size: 1.35rem;
                }
                .summary-product-price {
                    font-size: 1.35rem;
                }
                .summary-total-label {
                    font-size: 1.65rem;
                }
                .summary-total-price {
                    font-size: 1.65rem;
                }
                .payment-method-title {
                    font-size: 1.45rem;
                }
                .payment-method-desc {
                    font-size: 1.2rem;
                }
                .btn-luxury {
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                    font-size: 1.5rem;
                    padding: 22px;
                    border-radius: 9999px;
                }
                .btn-luxury:hover:not(:disabled) { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(207, 168, 95, 0.3); }
                .btn-luxury::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); transition: all 0.5s ease; }
                .btn-luxury:hover:not(:disabled)::after { left: 100%; }
                .checkout-card { transition: all 0.3s ease; border: 1px solid #dee2e6; }
                .checkout-card:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(0,0,0,0.05) !important; }
            `}</style>
            
            <div className="container">
                <motion.h2 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="fw-bold mb-5 text-center text-dark d-flex align-items-center justify-content-center checkout-title" 
                    style={{ fontFamily: 'var(--font-heading)', gap: '10px' }}
                >
                    Secure Checkout <ShieldCheck className="text-success" size={44} />
                </motion.h2>
                
                <div className="row g-5">
                    <motion.div 
                        className="col-lg-7"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                    >
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 checkout-card">
                            <h4 className="fw-bold mb-4 text-dark checkout-section-title">Billing Details</h4>
                            <form id="checkout-form" onSubmit={handlePlaceOrder}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">First Name *</label>
                                        <input type="text" className="form-control" required value={billingDetails.firstName} onChange={e => setBillingDetails({...billingDetails, firstName: e.target.value})} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Last Name *</label>
                                        <input type="text" className="form-control" required value={billingDetails.lastName} onChange={e => setBillingDetails({...billingDetails, lastName: e.target.value})} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Email Address *</label>
                                        <input type="email" className="form-control" required value={billingDetails.email} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Phone *</label>
                                        <input type="tel" className="form-control" required value={billingDetails.phone} onChange={e => setBillingDetails({...billingDetails, phone: e.target.value})} />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label">Street Address *</label>
                                        <input type="text" className="form-control" placeholder="House number and street name" required value={billingDetails.address} onChange={e => setBillingDetails({...billingDetails, address: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">Town / City *</label>
                                        <input type="text" className="form-control" required value={billingDetails.city} onChange={e => setBillingDetails({...billingDetails, city: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">State / County *</label>
                                        <input type="text" className="form-control" required value={billingDetails.state} onChange={e => setBillingDetails({...billingDetails, state: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">Postcode / ZIP *</label>
                                        <input type="text" className="form-control" required value={billingDetails.zip} onChange={e => setBillingDetails({...billingDetails, zip: e.target.value})} />
                                    </div>
                                </div>
                            </form>
                        </div>
                    </motion.div>
 
                    <motion.div 
                        className="col-lg-5"
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 checkout-card position-sticky" style={{ top: '100px' }}>
                            <h4 className="fw-bold mb-4 text-dark checkout-section-title">Your Order Summary</h4>
                            <div className="rounded-3 p-4 mb-4" style={{ backgroundColor: '#f8f9fa', border: '1px solid #dee2e6' }}>
                                <div className="d-flex justify-content-between border-bottom pb-2 mb-3" style={{ borderColor: '#dee2e6' }}>
                                    <span className="fw-bold text-dark summary-product-name">Product</span>
                                    <span className="fw-bold text-dark summary-product-price">Total</span>
                                </div>
                                {cartItems.map((item) => (
                                    <div key={item.id} className="d-flex justify-content-between mb-2 pb-2 border-bottom" style={{ borderColor: '#dee2e6' }}>
                                        <span className="text-muted summary-product-name">{item.name} <strong className="text-gold" style={{ color: 'var(--clr-gold-theme)' }}>× {item.quantity}</strong></span>
                                        <span className="text-dark fw-bold summary-product-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div className="d-flex justify-content-between mt-3 pt-2">
                                    <span className="fw-bold text-dark summary-total-label">Order Total</span>
                                    <span className="fw-bold summary-total-price" style={{ color: 'var(--clr-gold-theme)' }}>₹{cartTotal.toFixed(2)}</span>
                                </div>
                            </div>
                            
                            <div className="mb-4">
                                <div className="form-check mb-2">
                                    <input className="form-check-input" type="radio" name="paymentMethod" id="razorpay" defaultChecked />
                                    <label className="form-check-label fw-bold text-dark payment-method-title" htmlFor="razorpay">
                                        Online Payment (Razorpay)
                                    </label>
                                </div>
                                <p className="small text-muted mb-0 ps-4 payment-method-desc">Pay securely using Cards, NetBanking, UPI, or Wallets.</p>
                            </div>
 
                            <button 
                                type="submit" 
                                form="checkout-form"
                                className="btn w-100 py-3 rounded-pill fw-bold btn-luxury d-flex align-items-center justify-content-center"
                                style={{ background: 'var(--grad-gold)', color: '#000', gap: '10px' }}
                                disabled={loading}
                            >
                                {loading ? <><Loader2 size={26} className="spin" /> Processing Order...</> : 'Place Order Securely'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default Checkout;
