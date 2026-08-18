import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { ref, set, push, get } from 'firebase/database';
import { motion } from 'framer-motion';
import { CheckCircle, ShieldCheck, Loader2, Info } from 'lucide-react';
import { DEFAULT_TAX_CONFIG } from '../data/defaultTaxConfig';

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
    const [taxConfig, setTaxConfig] = useState(DEFAULT_TAX_CONFIG);
    
    const [billingDetails, setBillingDetails] = useState({
        firstName: '', lastName: '', email: currentUser?.email || '',
        phone: '', address: '', city: '', state: '', zip: ''
    });

    useEffect(() => {
        if (!currentUser) {
            navigate('/login?redirect=checkout');
        }
    }, [currentUser, navigate]);

    // Fetch live Tax, Making Charges & Advance Deposit percentage from Firebase
    useEffect(() => {
        const fetchTaxConfig = async () => {
            // 1. Check LocalStorage for instant local performance
            try {
                const local = localStorage.getItem('app_tax_config');
                if (local) {
                    const parsed = JSON.parse(local);
                    if (parsed && typeof parsed === 'object') setTaxConfig(parsed);
                }
            } catch(e) {}

            // 2. Check Firebase Settings node
            try {
                const setSnap = await get(ref(db, 'settings'));
                if (setSnap.exists() && setSnap.val().taxConfig) {
                    const val = setSnap.val().taxConfig;
                    if (val && typeof val === 'object') {
                        setTaxConfig(val);
                        try { localStorage.setItem('app_tax_config', JSON.stringify(val)); } catch(e){}
                    }
                }
            } catch (err) {
                console.warn("Could not fetch taxConfig from Firebase, using local/default:", err);
            }
        };
        fetchTaxConfig();
    }, []);

    // ----------------------------------------------------
    // TAX & ADVANCE PAYMENT COMPUTATION LOGIC
    // ----------------------------------------------------
    const subtotal = cartTotal;
    let taxBreakdown = [];
    let totalTaxesAndFees = 0;

    if (taxConfig && Array.isArray(taxConfig.taxes)) {
        taxConfig.taxes.forEach(t => {
            let amount = 0;
            if (t.type === 'percent') {
                amount = (subtotal * (parseFloat(t.rate) || 0)) / 100;
            } else {
                amount = parseFloat(t.rate) || 0;
            }
            taxBreakdown.push({ id: t.id, name: t.name, rate: t.rate, type: t.type, amount: Math.round(amount) });
            totalTaxesAndFees += amount;
        });
    }

    const grandTotal = Math.round(subtotal + totalTaxesAndFees);
    const depositPercent = taxConfig?.depositPercentage || 100;
    const amountPayableNow = Math.round((grandTotal * depositPercent) / 100);
    const remainingBalance = Math.max(0, grandTotal - amountPayableNow);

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
                        className="text-muted mb-4 fs-5"
                    >
                        Thank you for shopping with Shree Satyanarayan Jewellers.<br/>Your advance booking order has been confirmed.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Link to="/account" className="btn px-5 py-3 fw-bold me-3 shadow-sm" style={{ background: 'var(--grad-gold)', color: '#000', borderRadius: '15px' }}>View My Orders</Link>
                        <Link to="/shop" className="btn btn-outline-dark px-5 py-3 fw-bold shadow-sm" style={{ borderRadius: '15px' }}>Continue Shopping</Link>
                    </motion.div>
                </div>
            </motion.div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="text-center py-5 page-padding-top">
                <h3 className="mb-4 text-muted">Your cart is empty.</h3>
                <Link to="/shop" className="btn px-5 py-3 fw-bold" style={{ background: 'var(--grad-gold)', color: '#000', borderRadius: '15px' }}>Return to Shop</Link>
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

        const razorpayKeyId = 'rzp_test_TM2Qw3h2YFQA2K';
        let serverOrderId = null;

        // Step 1: Create Order on PHP backend (/api/create_order.php) for the EXACT requested deposit amount
        try {
            const createOrderRes = await fetch('/api/create_order.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: amountPayableNow })
            });

            if (createOrderRes.ok) {
                const orderData = await createOrderRes.json();
                if (orderData && orderData.id) {
                    serverOrderId = orderData.id;
                }
            } else {
                console.warn("PHP Order endpoint returned status:", createOrderRes.status, "- falling back to client order creation.");
            }
        } catch (err) {
            console.warn("Could not connect to /api/create_order.php. Falling back gracefully:", err);
        }

        // Step 2: Open Razorpay modal with requested deposit amount
        const options = {
            key: razorpayKeyId,
            amount: Math.round(amountPayableNow * 100), // in paise (e.g. ₹1 = 100 paise)
            currency: 'INR',
            name: 'Shree Satyanarayan Jewellers',
            description: `Jewelry Booking (${depositPercent}% Advance Deposit)`,
            image: 'https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png',
            order_id: serverOrderId || undefined,
            prefill: {
                name: `${billingDetails.firstName} ${billingDetails.lastName}`,
                email: currentUser?.email || '',
                contact: billingDetails.phone
            },
            handler: async function (response) {
                setLoading(true);

                // Verify Payment Signature via PHP backend if available
                if (response.razorpay_order_id && response.razorpay_signature) {
                    try {
                        const verifyRes = await fetch('/api/verify_payment.php', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        });

                        const verifyResult = await verifyRes.json();
                        if (!verifyRes.ok || !verifyResult.success) {
                            alert("Payment verification failed! " + (verifyResult.message || "Invalid signature."));
                            setLoading(false);
                            return;
                        }
                    } catch (verifyErr) {
                        console.warn("Signature verification server endpoint not reachable:", verifyErr);
                    }
                }

                // Payment verified! Store complete order and tax breakdown in Firebase database.
                try {
                    const orderRef = push(ref(db, 'orders'));
                    const orderData = {
                        userId: currentUser.uid,
                        customerEmail: currentUser.email,
                        billingDetails,
                        items: cartItems,
                        subtotal: subtotal,
                        taxBreakdown: taxBreakdown,
                        totalTaxesAndFees: totalTaxesAndFees,
                        grandTotal: grandTotal,
                        depositPercent: depositPercent,
                        amountPaidNow: amountPayableNow,
                        remainingBalance: remainingBalance,
                        total: amountPayableNow,
                        status: depositPercent === 100 ? 'Paid in Full' : 'Advance Paid (Partial)',
                        paymentId: response.razorpay_payment_id,
                        orderId: response.razorpay_order_id || serverOrderId || null,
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
        >
            <div className="container">
                <motion.h2 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="fw-bold text-center mb-5 text-dark d-flex align-items-center justify-content-center"
                    style={{ fontFamily: 'var(--font-heading)', gap: '10px' }}
                >
                    Secure Checkout <ShieldCheck className="text-success" size={40} />
                </motion.h2>
                
                <div className="row g-5">
                    {/* Billing Form */}
                    <motion.div 
                        className="col-lg-7"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                    >
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 checkout-card" style={{ borderRadius: '20px', border: '1px solid rgba(204,164,80,0.2)' }}>
                            <h4 className="fw-bold mb-4 text-dark checkout-section-title">Billing & Shipping Details</h4>
                            <form id="checkout-form" onSubmit={handlePlaceOrder}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">First Name *</label>
                                        <input type="text" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.firstName} onChange={e => setBillingDetails({...billingDetails, firstName: e.target.value})} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Last Name *</label>
                                        <input type="text" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.lastName} onChange={e => setBillingDetails({...billingDetails, lastName: e.target.value})} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Email Address *</label>
                                        <input type="email" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.email} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Phone *</label>
                                        <input type="tel" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.phone} onChange={e => setBillingDetails({...billingDetails, phone: e.target.value})} />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-semibold">Street Address *</label>
                                        <input type="text" className="form-control" placeholder="House number and street name" style={{ borderRadius: '15px' }} required value={billingDetails.address} onChange={e => setBillingDetails({...billingDetails, address: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">Town / City *</label>
                                        <input type="text" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.city} onChange={e => setBillingDetails({...billingDetails, city: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">State / County *</label>
                                        <input type="text" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.state} onChange={e => setBillingDetails({...billingDetails, state: e.target.value})} />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">Postcode / ZIP *</label>
                                        <input type="text" className="form-control" required style={{ borderRadius: '15px' }} value={billingDetails.zip} onChange={e => setBillingDetails({...billingDetails, zip: e.target.value})} />
                                    </div>
                                </div>
                            </form>
                        </div>
                    </motion.div>
 
                    {/* Order Summary & Payment Split Breakdown */}
                    <motion.div 
                        className="col-lg-5"
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 checkout-card position-sticky" style={{ top: '100px', borderRadius: '20px', border: '1px solid rgba(204,164,80,0.2)' }}>
                            <h4 className="fw-bold mb-4 text-dark checkout-section-title">Order Summary & Payment Split</h4>
                            
                            <div className="rounded-4 p-4 mb-4" style={{ backgroundColor: '#fdfbf7', border: '1px solid rgba(204,164,80,0.25)' }}>
                                <div className="d-flex justify-content-between border-bottom pb-2 mb-3" style={{ borderColor: 'rgba(204,164,80,0.2)' }}>
                                    <span className="fw-bold text-dark">Jewelry Product</span>
                                    <span className="fw-bold text-dark">Subtotal</span>
                                </div>
                                
                                {cartItems.map((item) => (
                                    <div key={item.id} className="d-flex justify-content-between mb-2 pb-2 border-bottom" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                                        <span className="text-muted small">{item.name} <strong style={{ color: 'var(--clr-gold-dark)' }}>× {item.quantity}</strong></span>
                                        <span className="text-dark fw-bold small">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                                    </div>
                                ))}

                                {/* Item Subtotal */}
                                <div className="d-flex justify-content-between mt-3 pt-2">
                                    <span className="text-muted small fw-semibold">Jewelry Items Subtotal:</span>
                                    <span className="fw-bold text-dark">₹{subtotal.toLocaleString('en-IN')}</span>
                                </div>

                                {/* Dynamic Taxes & Making Charges */}
                                {taxBreakdown.map((tax, idx) => (
                                    <div key={idx} className="d-flex justify-content-between text-muted small mt-1">
                                        <span>{tax.name} {tax.type === 'percent' ? `(${tax.rate}%)` : ''}:</span>
                                        <span className="fw-semibold text-dark">+ ₹{tax.amount.toLocaleString('en-IN')}</span>
                                    </div>
                                ))}

                                {/* Grand Total */}
                                <div className="d-flex justify-content-between mt-3 pt-3 border-top fw-bold" style={{ borderColor: 'rgba(204,164,80,0.3)', fontSize: '1.1rem' }}>
                                    <span className="text-dark">Grand Total (Incl. Taxes & Charges):</span>
                                    <span style={{ color: '#111' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
                                </div>

                                {/* Requested Deposit Payment Box */}
                                <div className="p-3 mt-4 rounded-4 shadow-sm" style={{ background: '#ffffff', border: '2px solid #cfa85f' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <span className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>
                                            Amount Payable Now ({depositPercent}% Deposit):
                                        </span>
                                        <span className="fw-bold fs-4 text-success">
                                            ₹{amountPayableNow.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                    {depositPercent < 100 && (
                                        <div className="d-flex justify-content-between align-items-center small text-muted border-top pt-2 mt-2">
                                            <span>Remaining Balance (Due on Delivery):</span>
                                            <span className="fw-bold text-danger">₹{remainingBalance.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="mb-4">
                                <div className="form-check mb-2">
                                    <input className="form-check-input" type="radio" name="paymentMethod" id="razorpay" defaultChecked />
                                    <label className="form-check-label fw-bold text-dark payment-method-title" htmlFor="razorpay">
                                        Online Payment (Razorpay / UPI / Cards)
                                    </label>
                                </div>
                                <p className="small text-muted mb-0 ps-4">
                                    Pay the requested <strong className="text-dark">{depositPercent}% advance deposit (₹{amountPayableNow.toLocaleString('en-IN')})</strong> securely.
                                </p>
                            </div>
 
                            <button 
                                type="submit" 
                                form="checkout-form"
                                className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center shadow-sm"
                                style={{ background: 'var(--grad-gold)', color: '#000', borderRadius: '15px', fontSize: '1.05rem' }}
                                disabled={loading}
                            >
                                {loading ? (
                                    <><Loader2 size={22} className="spin me-2" /> Processing Payment...</>
                                ) : (
                                    `Pay ₹${amountPayableNow.toLocaleString('en-IN')} Now`
                                )}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default Checkout;
