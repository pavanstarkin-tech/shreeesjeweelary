import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // Default to user
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save user role in Realtime Database
      await set(ref(db, 'users/' + user.uid), {
        email: user.email,
        role: role
      });

      if (role === 'admin') {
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
    <div className="container" style={{ padding: '100px 0', maxWidth: '500px' }}>
      <h2 className="text-center mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Register</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit} style={{ background: '#fdfbf7', padding: '30px', borderRadius: '12px', border: '1px solid rgba(204, 164, 80, 0.2)' }}>
        <div className="mb-3">
          <label className="form-label">Email address</label>
          <input 
            type="email" 
            className="form-control" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ borderRadius: '8px' }}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input 
            type="password" 
            className="form-control" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ borderRadius: '8px' }}
          />
        </div>
        <div className="mb-4">
          <label className="form-label">Select Role</label>
          <select 
            className="form-select" 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            style={{ borderRadius: '8px' }}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <small className="text-muted d-block mt-1">Note: Admin selection is available for demonstration purposes.</small>
        </div>
        <button disabled={loading} type="submit" className="btn w-100" style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)', fontWeight: 'bold', borderRadius: '8px', padding: '10px' }}>
          {loading ? 'Registering...' : 'Register'}
        </button>
        <div className="text-center mt-3">
          Already have an account? <Link to="/login" style={{ color: 'var(--clr-gold-dark)' }}>Login</Link>
        </div>
      </form>
    </div>
  );
}
