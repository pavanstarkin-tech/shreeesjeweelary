import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Sparkles, Heart, ShieldCheck, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { setUserRole } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
            const user = userCredential.user;

            const isAdmin = email.trim().toLowerCase().includes('admin');
            if (isAdmin) {
                setUserRole('admin');
                localStorage.setItem(`role_${user.uid}`, 'admin');
                navigate('/admin');
                return;
            }

            try {
                const userRef = ref(db, `users/${user.uid}`);
                const snapshot = await get(userRef);

                if (snapshot.exists() && snapshot.val().role === 'admin') {
                    setUserRole('admin');
                    localStorage.setItem(`role_${user.uid}`, 'admin');
                    navigate('/admin');
                } else {
                    setUserRole('user');
                    localStorage.setItem(`role_${user.uid}`, 'user');
                    navigate('/');
                }
            } catch (dbErr) {
                console.warn('Could not fetch user role from Realtime Database:', dbErr);
                setUserRole('user');
                navigate('/');
            }
        } catch (err) {
            const code = err?.code || '';
            if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
                setError('Invalid email or password. Please check your details and try again.');
            } else if (code === 'auth/too-many-requests') {
                setError('Too many sign-in attempts. Please wait a moment before trying again.');
            } else {
                setError(err?.message || 'Unable to sign in right now. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="cust-login-section">
            <style>{`
                .cust-login-section {
                    min-height: 100vh;
                    padding: 140px 20px 80px;
                    background:
                        radial-gradient(circle at top right, rgba(207, 168, 95, 0.14), transparent 45%),
                        linear-gradient(180deg, #faf7f1 0%, #f3ede2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                }

                .cust-login-shell {
                    width: 100%;
                    max-width: 960px;
                    background: #ffffff;
                    border-radius: 28px;
                    overflow: hidden;
                    border: 1px solid rgba(207, 168, 95, 0.28);
                    box-shadow: 0 28px 70px rgba(24, 20, 15, 0.1);
                    display: grid;
                    grid-template-columns: 1.05fr 1fr;
                }

                .cust-login-visual {
                    position: relative;
                    background-color: #11100e;
                    background-image: url('./assets/img/admin-login-bg.jpg');
                    background-size: cover;
                    background-position: center;
                    padding: 44px 38px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    color: #ffffff;
                }
                .cust-login-visual::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(160deg, rgba(14, 13, 11, 0.72) 0%, rgba(14, 13, 11, 0.88) 100%);
                }
                .cust-login-visual > * {
                    position: relative;
                    z-index: 2;
                }

                .cust-login-crest {
                    display: inline-flex;
                    align-items: center;
                    gap: 12px;
                }
                .cust-login-crest-box {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
                    background: rgba(207, 168, 95, 0.14);
                    border: 1px solid rgba(207, 168, 95, 0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 6px;
                }
                .cust-login-crest-box img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }

                .cust-login-visual-title {
                    font-family: 'Playfair Display', Georgia, serif;
                    font-size: 2rem;
                    font-weight: 700;
                    line-height: 1.25;
                    color: #ffffff;
                    margin: 0 0 12px;
                }
                .cust-login-visual-title span {
                    color: #e8c67a;
                }

                .cust-login-perks {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    margin-top: 24px;
                }
                .cust-login-perk {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    font-size: 13px;
                    color: rgba(255, 255, 255, 0.82);
                }
                .cust-login-perk-icon {
                    width: 30px;
                    height: 30px;
                    border-radius: 10px;
                    background: rgba(207, 168, 95, 0.16);
                    border: 1px solid rgba(207, 168, 95, 0.32);
                    color: #e8c67a;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .cust-login-form-pane {
                    padding: 46px 42px;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    background: #ffffff;
                }

                .cust-login-title {
                    font-family: 'Playfair Display', Georgia, serif;
                    font-size: 1.9rem;
                    font-weight: 700;
                    color: #181614;
                    margin: 0 0 6px;
                }
                .cust-login-subtitle {
                    font-size: 13.5px;
                    color: #78716c;
                    margin: 0 0 26px;
                }

                .cust-login-label {
                    display: block;
                    font-size: 11.5px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    color: #57534e;
                    margin-bottom: 7px;
                }

                .cust-login-input-wrap {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .cust-login-input-icon {
                    position: absolute;
                    left: 14px;
                    color: #a8853a;
                    pointer-events: none;
                    display: flex;
                }
                .cust-login-input {
                    width: 100%;
                    background: #faf8f4;
                    border: 1px solid #e5dfd5;
                    border-radius: 14px;
                    padding: 13px 44px 13px 42px;
                    color: #181614;
                    font-size: 14px;
                    outline: none;
                    transition: all 0.2s ease;
                }
                .cust-login-input:focus {
                    background: #ffffff;
                    border-color: #cfa85f;
                    box-shadow: 0 0 0 3px rgba(207, 168, 95, 0.18);
                }

                .cust-login-eye {
                    position: absolute;
                    right: 10px;
                    background: transparent;
                    border: none;
                    color: #78716c;
                    padding: 6px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                }
                .cust-login-eye:hover {
                    color: #181614;
                }

                .cust-login-btn {
                    width: 100%;
                    padding: 14px 20px;
                    border-radius: 14px;
                    border: none;
                    background: linear-gradient(135deg, #ecc97b 0%, #cfa85f 55%, #b08332 100%);
                    color: #11100e;
                    font-size: 14.5px;
                    font-weight: 700;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    box-shadow: 0 10px 24px rgba(207, 168, 95, 0.32);
                    transition: all 0.25s ease;
                }
                .cust-login-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 14px 30px rgba(207, 168, 95, 0.45);
                }
                .cust-login-btn:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .cust-login-error {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 12px 14px;
                    border-radius: 14px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    font-size: 13px;
                    margin-bottom: 18px;
                }

                .cust-login-links {
                    margin-top: 24px;
                    padding-top: 18px;
                    border-top: 1px solid #f0ebe1;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    text-align: center;
                    font-size: 13.5px;
                    color: #57534e;
                }
                .cust-login-links a {
                    color: #9a6e19;
                    font-weight: 700;
                    text-decoration: none;
                }
                .cust-login-links a:hover {
                    text-decoration: underline;
                }

                @media (max-width: 820px) {
                    .cust-login-shell {
                        grid-template-columns: 1fr;
                        max-width: 480px;
                    }
                    .cust-login-visual {
                        padding: 28px 26px;
                    }
                    .cust-login-visual-title {
                        font-size: 1.55rem;
                    }
                    .cust-login-perks {
                        display: none;
                    }
                    .cust-login-form-pane {
                        padding: 32px 26px;
                    }
                }
            `}</style>

            <motion.div
                className="cust-login-shell"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
                {/* Left Editorial Visual Panel */}
                <div className="cust-login-visual">
                    <div className="cust-login-crest">
                        <div className="cust-login-crest-box">
                            <img
                                src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png"
                                alt="Shree Satyanarayan Jewellers"
                            />
                        </div>
                        <div>
                            <div className="fw-bold" style={{ fontFamily: 'Playfair Display', fontSize: '1.05rem' }}>
                                Shree Satyanarayan
                            </div>
                            <div style={{ fontSize: '10.5px', letterSpacing: '0.18em', color: '#e8c67a', textTransform: 'uppercase' }}>
                                Fine Jewellers
                            </div>
                        </div>
                    </div>

                    <div className="my-4">
                        <h2 className="cust-login-visual-title">
                            Timeless <span>22K Craftsmanship</span>, Personalized for You
                        </h2>
                        <p className="m-0" style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.72)', lineHeight: 1.65 }}>
                            Sign in to access your saved wishlist, track bespoke orders, and enjoy seamless Virtual AR Try-On.
                        </p>

                        <div className="cust-login-perks">
                            <div className="cust-login-perk">
                                <span className="cust-login-perk-icon"><Sparkles size={15} /></span>
                                <span>Live AR Virtual Jewellery Try-On Studio</span>
                            </div>
                            <div className="cust-login-perk">
                                <span className="cust-login-perk-icon"><Heart size={15} /></span>
                                <span>Save favourite bridal &amp; heritage pieces</span>
                            </div>
                            <div className="cust-login-perk">
                                <span className="cust-login-perk-icon"><ShieldCheck size={15} /></span>
                                <span>BIS Hallmarked &amp; Insured Delivery Tracking</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.45)' }}>
                        © {new Date().getFullYear()} Shree Satyanarayan Jewellers
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="cust-login-form-pane">
                    <h2 className="cust-login-title">Welcome Back</h2>
                    <p className="cust-login-subtitle">Sign in to your Shree Satyanarayan Jewellers account</p>

                    {error && (
                        <div className="cust-login-error">
                            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="cust-login-label" htmlFor="customer-email">Email Address</label>
                            <div className="cust-login-input-wrap">
                                <span className="cust-login-input-icon"><Mail size={17} /></span>
                                <input
                                    id="customer-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="cust-login-input"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="cust-login-label" htmlFor="customer-password">Password</label>
                            <div className="cust-login-input-wrap">
                                <span className="cust-login-input-icon"><Lock size={17} /></span>
                                <input
                                    id="customer-password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="cust-login-input"
                                />
                                <button
                                    type="button"
                                    className="cust-login-eye"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="cust-login-btn">
                            {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
                        </button>
                    </form>

                    <div className="cust-login-links">
                        <div>
                            Don&apos;t have an account? <Link to="/register">Create Account</Link>
                        </div>
                        <div style={{ fontSize: '12px', color: '#a8a29e' }}>
                            Store Administrator? <Link to="/admin/login" style={{ color: '#57534e' }}>Admin Login →</Link>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
