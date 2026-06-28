import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Check role to redirect
            const userRef = ref(db, `users/${user.uid}`);
            const snapshot = await get(userRef);
            
            if (snapshot.exists() && snapshot.val().role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="page-content-wrapper" className="p-9">
            <div className="container" style={{ padding: '100px 0', maxWidth: '500px' }}>
                <h2 className="text-center mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Login</h2>
                {error && <div className="alert alert-danger">{error}</div>}
                
                <div className="login-reg-form-wrap" style={{ background: '#fdfbf7', padding: '30px', borderRadius: '12px', border: '1px solid rgba(204, 164, 80, 0.2)' }}>
                    <form onSubmit={handleSubmit}>
                        <div className="single-input-item mb-3">
                            <input 
                                type="email" 
                                placeholder="Enter your Email" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="form-control"
                                style={{ borderRadius: '8px' }}
                            />
                        </div>

                        <div className="single-input-item mb-4">
                            <input 
                                type="password" 
                                placeholder="Enter your Password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="form-control"
                                style={{ borderRadius: '8px' }}
                            />
                        </div>

                        <div className="single-input-item">
                            <button disabled={loading} className="btn w-100" style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)', fontWeight: 'bold', borderRadius: '8px', padding: '10px' }}>
                                {loading ? 'Logging in...' : 'Login'}
                            </button>
                        </div>
                    </form>
                    <div className="text-center mt-3">
                        Don't have an account? <Link to="/register" style={{ color: 'var(--clr-gold-dark)' }}>Register</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
