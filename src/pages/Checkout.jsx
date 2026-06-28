import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { ref, set, push } from 'firebase/database';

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
            <div className="py-5 text-center" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div className="container">
                    <div className="d-inline-flex align-items-center justify-content-center bg-success text-white rounded-circle mb-4" style={{ width: '80px', height: '80px' }}>
                        <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <h2 className="fw-bold mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Order Placed Successfully!</h2>
                    <p className="text-muted mb-5">Thank you for shopping with Shree Satyanarayan Jewellers. Your order is being processed.</p>
                    <Link to="/account" className="btn px-5 py-3 rounded-pill fw-bold me-3" style={{ background: 'var(--grad-gold)', color: '#000' }}>View My Orders</Link>
                    <Link to="/shop" className="btn btn-outline-dark px-5 py-3 rounded-pill fw-bold">Continue Shopping</Link>
                </div>
            </div>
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

        try {
            const orderRef = push(ref(db, 'orders'));
            const orderId = orderRef.key;

            const orderData = {
                userId: currentUser.uid,
                customerEmail: currentUser.email,
                billingDetails,
                items: cartItems,
                total: cartTotal,
                status: 'Pending',
                createdAt: new Date().toISOString()
            };

            await set(orderRef, orderData);
            
            clearCart();
            setOrderPlaced(true);
        } catch (error) {
            console.error("Error placing order:", error);
            alert("Failed to place order. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="py-5 bg-light min-vh-100">
            <div className="container">
                <h2 className="fw-bold mb-5 text-center" style={{ fontFamily: 'var(--font-heading)' }}>Checkout</h2>
                
                <div className="row g-5">
                    <div className="col-lg-7">
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5">
                            <h4 className="fw-bold mb-4">Billing Details</h4>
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
                    </div>

                    <div className="col-lg-5">
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5">
                            <h4 className="fw-bold mb-4">Your Order</h4>
                            <div className="bg-light rounded-3 p-4 mb-4">
                                <div className="d-flex justify-content-between border-bottom pb-2 mb-3">
                                    <span className="fw-bold">Product</span>
                                    <span className="fw-bold">Total</span>
                                </div>
                                {cartItems.map((item) => (
                                    <div key={item.id} className="d-flex justify-content-between mb-2 pb-2 border-bottom">
                                        <span className="text-muted">{item.name} <strong className="text-dark">× {item.quantity}</strong></span>
                                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div className="d-flex justify-content-between mt-3 pt-2">
                                    <span className="fw-bold text-dark fs-5">Order Total</span>
                                    <span className="fw-bold text-dark fs-5" style={{ color: 'var(--clr-gold-theme)' }}>₹{cartTotal.toFixed(2)}</span>
                                </div>
                            </div>
                            
                            <div className="mb-4">
                                <div className="form-check mb-2">
                                    <input className="form-check-input" type="radio" name="paymentMethod" id="cod" defaultChecked />
                                    <label className="form-check-label fw-bold" htmlFor="cod">
                                        Cash on Delivery (Pay Later)
                                    </label>
                                </div>
                                <p className="small text-muted mb-0 ps-4">Pay securely when the jewelry arrives at your doorstep.</p>
                            </div>

                            <button 
                                type="submit" 
                                form="checkout-form"
                                className="btn w-100 py-3 rounded-pill fw-bold"
                                style={{ background: 'var(--grad-gold)', color: '#000' }}
                                disabled={loading}
                            >
                                {loading ? 'Processing...' : 'Place Order Now'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
