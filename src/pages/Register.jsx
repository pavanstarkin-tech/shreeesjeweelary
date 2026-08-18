import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set, get } from 'firebase/database';
import { CheckCircle2, ShieldCheck, AlertCircle, X } from 'lucide-react';
import { DEFAULT_TERMS_PRIVACY } from '../data/defaultTerms';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  
  const [termsRules, setTermsRules] = useState(DEFAULT_TERMS_PRIVACY);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch dynamic terms & conditions from Firebase
  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const snapshot = await get(ref(db, 'settings/termsAndPrivacy'));
        if (snapshot.exists()) {
          const val = snapshot.val();
          let parsed = [];
          try { parsed = typeof val === 'string' ? JSON.parse(val) : val; } catch(e) {}
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTermsRules(parsed);
          }
        }
      } catch (err) {
        console.warn("Could not fetch terms, using defaults:", err);
      }
    };
    fetchTerms();
  }, []);

  // Password Strength Evaluator
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: '', color: '', percent: 0 };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { label: 'Weak', color: '#e53e3e', percent: 33 };
    if (score <= 4) return { label: 'Medium', color: '#dd6b20', percent: 66 };
    return { label: 'Strong', color: '#38a169', percent: 100 };
  };

  const strength = getPasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords do not match! Please check confirm password.");
      return;
    }

    if (!agreedTerms) {
      setError("Please agree to the Terms & Conditions and Privacy Policy to register.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save user account role as standard 'user'
      await set(ref(db, 'users/' + user.uid), {
        email: user.email,
        role: 'user',
        createdAt: new Date().toISOString()
      });

      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-padding-top" style={{ paddingTop: '180px', paddingBottom: '80px', maxWidth: '520px' }}>
      <h2 className="text-center mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Register Account</h2>
      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: '15px' }}>
          <AlertCircle size={20} /> {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} style={{ background: '#fdfbf7', padding: '32px', borderRadius: '20px', border: '1px solid rgba(204, 164, 80, 0.25)', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }}>
        
        {/* Email Address */}
        <div className="mb-3">
          <label className="form-label fw-semibold text-dark">Email address</label>
          <input 
            type="email" 
            className="form-control" 
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ borderRadius: '15px', padding: '12px 16px' }}
          />
        </div>

        {/* Password */}
        <div className="mb-3">
          <label className="form-label fw-semibold text-dark">Password</label>
          <input 
            type="password" 
            className="form-control" 
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ borderRadius: '15px', padding: '12px 16px' }}
          />
          
          {/* Password Strength Indicator Bar */}
          {password.length > 0 && (
            <div className="mt-2">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small text-muted">Password Strength:</span>
                <span className="small fw-bold" style={{ color: strength.color }}>{strength.label}</span>
              </div>
              <div className="progress" style={{ height: '6px', borderRadius: '10px', backgroundColor: '#e2e8f0' }}>
                <div 
                  className="progress-bar" 
                  role="progressbar" 
                  style={{ width: `${strength.percent}%`, backgroundColor: strength.color, borderRadius: '10px', transition: 'all 0.3s ease' }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="mb-3">
          <label className="form-label fw-semibold text-dark">Confirm Password</label>
          <input 
            type="password" 
            className="form-control" 
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            style={{ 
              borderRadius: '15px', 
              padding: '12px 16px',
              borderColor: passwordsMatch ? '#38a169' : passwordsMismatch ? '#e53e3e' : ''
            }}
          />
          
          {/* Match Status Feedback Badge */}
          {passwordsMatch && (
            <div className="small fw-bold mt-1 text-success d-flex align-items-center gap-1">
              <CheckCircle2 size={14} /> Passwords match
            </div>
          )}
          {passwordsMismatch && (
            <div className="small fw-bold mt-1 text-danger d-flex align-items-center gap-1">
              <AlertCircle size={14} /> Passwords do not match
            </div>
          )}
        </div>

        {/* Terms & Conditions Checkbox */}
        <div className="mb-4 form-check">
          <input 
            type="checkbox" 
            className="form-check-input" 
            id="termsCheckbox"
            checked={agreedTerms}
            onChange={(e) => setAgreedTerms(e.target.checked)}
            required
            style={{ borderRadius: '6px', cursor: 'pointer', marginTop: '3px' }}
          />
          <label className="form-check-label small text-muted ms-1" htmlFor="termsCheckbox" style={{ cursor: 'pointer' }}>
            I agree to the{' '}
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
              className="text-decoration-underline fw-bold"
              style={{ color: 'var(--clr-gold-dark)' }}
            >
              Terms & Conditions
            </a>
            {' '}and{' '}
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
              className="text-decoration-underline fw-bold"
              style={{ color: 'var(--clr-gold-dark)' }}
            >
              Privacy Policy
            </a>
          </label>
        </div>

        {/* Submit Button */}
        <button 
          disabled={loading || passwordsMismatch || !agreedTerms} 
          type="submit" 
          className="btn w-100 fw-bold shadow-sm" 
          style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)', borderRadius: '15px', padding: '14px', fontSize: '1.05rem' }}
        >
          {loading ? 'Creating Account...' : 'Register Account'}
        </button>

        <div className="text-center mt-3 small text-muted">
          Already have an account? <Link to="/login" style={{ color: 'var(--clr-gold-dark)', fontWeight: '600' }}>Login</Link>
        </div>
      </form>

      {/* TERMS & PRIVACY POLICY MODAL */}
      {showTermsModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="bg-white shadow-lg p-4 p-md-5" style={{ borderRadius: '25px', maxWidth: '550px', width: '100%', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-3">
              <h4 className="m-0 fw-bold d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)', color: '#111' }}>
                <ShieldCheck style={{ color: '#8a6214' }} /> Terms & Privacy Policy
              </h4>
              <button onClick={() => setShowTermsModal(false)} className="btn-close" aria-label="Close"></button>
            </div>
            
            <p className="text-muted small mb-4">Please review our official store conditions and privacy guidelines below:</p>

            <div className="d-flex flex-column gap-3 mb-4">
              {termsRules.map((rule, idx) => (
                <div key={idx} className="p-3 rounded-4 border d-flex align-items-start gap-3" style={{ background: '#fdfbf7', borderColor: 'rgba(204,164,80,0.25)' }}>
                  <CheckCircle2 size={18} className="flex-shrink-0 mt-1" style={{ color: '#8a6214' }} />
                  <span style={{ fontSize: '0.9rem', color: '#2d3748', lineHeight: '1.5' }}>{rule}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => { setAgreedTerms(true); setShowTermsModal(false); }} 
              className="btn w-100 py-3 fw-bold text-dark shadow-sm" 
              style={{ background: 'var(--grad-gold)', borderRadius: '15px' }}
            >
              I Accept Terms & Conditions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
