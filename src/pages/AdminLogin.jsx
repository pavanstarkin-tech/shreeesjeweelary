import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, AlertCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { currentUser, userRole, setUserRole } = useAuth();

  // If already logged in as admin, go straight to Admin Panel
  useEffect(() => {
    if (currentUser) {
      const isAdminEmail = currentUser.email && currentUser.email.toLowerCase().includes('admin');
      const isRoleAdmin =
        userRole === 'admin' ||
        isAdminEmail ||
        localStorage.getItem(`role_${currentUser.uid}`) === 'admin';
      if (isRoleAdmin) {
        navigate('/admin', { replace: true });
      }
    }
  }, [currentUser, userRole, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      let isAdmin = email.trim().toLowerCase().includes('admin');
      if (!isAdmin) {
        try {
          const snapshot = await get(ref(db, `users/${user.uid}`));
          if (snapshot.exists() && snapshot.val()?.role === 'admin') {
            isAdmin = true;
          }
        } catch (dbErr) {
          console.warn('Could not verify role in Realtime DB:', dbErr);
        }
      }

      if (isAdmin) {
        setUserRole('admin');
        localStorage.setItem(`role_${user.uid}`, 'admin');
        navigate('/admin', { replace: true });
      } else {
        await signOut(auth);
        setError('This account does not have Administrator privileges. Please sign in with an admin account.');
      }
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Invalid admin email or password. Please check your credentials and try again.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.');
      } else {
        setError(err?.message || 'Unable to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-login-page">
      <style>{`
        .adm-login-page {
          min-height: 100vh;
          width: 100%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background-color: #0b0a09;
          background-image: url('./assets/img/admin-login-bg.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          overflow: hidden;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .adm-login-overlay {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at center, rgba(12, 11, 9, 0.45) 0%, rgba(8, 7, 6, 0.86) 100%),
            linear-gradient(180deg, rgba(10, 9, 8, 0.55) 0%, rgba(10, 9, 8, 0.78) 100%);
          z-index: 1;
        }

        .adm-login-back {
          position: fixed;
          top: 24px;
          left: 24px;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 30px;
          background: rgba(15, 14, 12, 0.68);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(207, 168, 95, 0.28);
          color: rgba(255, 255, 255, 0.88);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
        }
        .adm-login-back:hover {
          background: rgba(207, 168, 95, 0.2);
          border-color: #cfa85f;
          color: #f5d061;
          text-decoration: none;
        }

        .adm-login-card {
          position: relative;
          z-index: 5;
          width: 100%;
          max-width: 440px;
          background: rgba(16, 15, 13, 0.78);
          backdrop-filter: blur(26px) saturate(150%);
          -webkit-backdrop-filter: blur(26px) saturate(150%);
          border: 1px solid rgba(207, 168, 95, 0.34);
          border-radius: 28px;
          padding: 40px 36px 34px;
          box-shadow:
            0 32px 80px rgba(0, 0, 0, 0.65),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }

        .adm-login-logo-wrap {
          width: 68px;
          height: 68px;
          margin: 0 auto 16px;
          border-radius: 20px;
          background: rgba(207, 168, 95, 0.12);
          border: 1px solid rgba(207, 168, 95, 0.38);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          box-shadow: 0 10px 28px rgba(207, 168, 95, 0.16);
        }
        .adm-login-logo-wrap img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .adm-login-kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 20px;
          background: rgba(207, 168, 95, 0.14);
          border: 1px solid rgba(207, 168, 95, 0.32);
          color: #e8c67a;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .adm-login-heading {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.85rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 6px;
          letter-spacing: 0.01em;
        }

        .adm-login-sub {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.6);
          margin: 0;
        }

        .adm-login-field-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 7px;
        }

        .adm-login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .adm-login-input-icon {
          position: absolute;
          left: 15px;
          color: rgba(207, 168, 95, 0.8);
          pointer-events: none;
          display: flex;
        }

        .adm-login-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 14px;
          padding: 13px 44px 13px 44px;
          color: #ffffff;
          font-size: 14px;
          outline: none;
          transition: all 0.25s ease;
        }
        .adm-login-input::placeholder {
          color: rgba(255, 255, 255, 0.35);
        }
        .adm-login-input:focus {
          border-color: #cfa85f;
          background: rgba(255, 255, 255, 0.09);
          box-shadow: 0 0 0 3px rgba(207, 168, 95, 0.2);
        }

        .adm-login-eye {
          position: absolute;
          right: 12px;
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.55);
          padding: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: color 0.2s ease;
        }
        .adm-login-eye:hover {
          color: #e8c67a;
        }

        .adm-login-submit {
          width: 100%;
          padding: 14px 20px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #ecc97b 0%, #cfa85f 55%, #b08332 100%);
          color: #11100e;
          font-size: 14.5px;
          font-weight: 700;
          letter-spacing: 0.03em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 12px 28px rgba(207, 168, 95, 0.3);
          transition: all 0.25s ease;
        }
        .adm-login-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 16px 34px rgba(207, 168, 95, 0.45);
        }
        .adm-login-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .adm-login-error {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 14px;
          background: rgba(239, 68, 68, 0.14);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #fecaca;
          font-size: 13px;
          line-height: 1.45;
          margin-bottom: 18px;
        }

        .adm-login-footer {
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.09);
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.45);
        }
        .adm-login-footer a {
          color: #e8c67a;
          text-decoration: none;
          font-weight: 600;
        }
        .adm-login-footer a:hover {
          text-decoration: underline;
        }

        @media (max-width: 520px) {
          .adm-login-card {
            padding: 32px 22px 28px;
          }
          .adm-login-back {
            top: 14px;
            left: 14px;
            padding: 8px 14px;
          }
        }
      `}</style>

      <div className="adm-login-overlay" />

      <Link to="/" className="adm-login-back">
        <ArrowLeft size={16} /> Back to Storefront
      </Link>

      <motion.div
        className="adm-login-card"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="text-center mb-4">
          <div className="adm-login-logo-wrap">
            <img
              src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png"
              alt="Shree Satyanarayan Jewellers"
            />
          </div>
          <h2 className="adm-login-heading">Administrator Sign In</h2>
          <p className="adm-login-sub">Shree Satyanarayan Jewellers • Restricted Access</p>
        </div>

        {error && (
          <div className="adm-login-error">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="adm-login-field-label" htmlFor="admin-email">Admin Email</label>
            <div className="adm-login-input-wrap">
              <span className="adm-login-input-icon"><Mail size={17} /></span>
              <input
                id="admin-email"
                type="email"
                className="adm-login-input"
                placeholder="admin@ssjewellery.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="adm-login-field-label" htmlFor="admin-password">Password</label>
            <div className="adm-login-input-wrap">
              <span className="adm-login-input-icon"><Lock size={17} /></span>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="adm-login-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="adm-login-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="adm-login-submit">
            <Sparkles size={16} />
            {loading ? 'Verifying Credentials...' : 'Enter Admin Portal'}
          </button>
        </form>

        <div className="adm-login-footer">
          <span>Customer account?</span>
          <Link to="/login">Customer Sign In →</Link>
        </div>
      </motion.div>
    </div>
  );
}
