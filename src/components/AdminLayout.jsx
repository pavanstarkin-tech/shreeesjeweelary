import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { 
    LayoutDashboard, 
    LogOut, 
    Store,
    Package,
    Tags
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/');
        } catch (error) {
            console.error("Error logging out", error);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fdfbf7' }}>
            {/* Sidebar */}
            <aside style={{
                width: '260px',
                backgroundColor: 'var(--clr-black)',
                color: 'var(--clr-white)',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-dark)',
                zIndex: 10
            }}>
                <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <Link to="/" style={{ display: 'block', textDecoration: 'none' }}>
                        <img 
                            src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" 
                            alt="Logo" 
                            style={{ height: '40px', marginBottom: '1rem' }} 
                        />
                        <h5 style={{ color: 'var(--clr-gold-theme)', margin: 0, fontSize: '1.1rem', letterSpacing: '1px' }}>Admin Portal</h5>
                    </Link>
                </div>

                <nav style={{ flex: 1, padding: '1.5rem 0' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        <li>
                            <Link to="/admin" style={navLinkStyle(location.pathname === '/admin')}>
                                <LayoutDashboard size={18} />
                                Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link to="/" style={navLinkStyle(false)}>
                                <Store size={18} />
                                View Storefront
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <button 
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'var(--clr-white)',
                            padding: '10px 15px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, overflowY: 'auto' }}>
                <header style={{ 
                    background: 'var(--clr-white)', 
                    padding: '1.5rem 2.5rem', 
                    boxShadow: 'var(--shadow-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--clr-black)' }}>System Administration</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span style={{ fontSize: '14px', color: 'var(--clr-gray-text)' }}>Logged in as <strong>Administrator</strong></span>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--grad-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--clr-black)', fontWeight: 'bold' }}>
                            A
                        </div>
                    </div>
                </header>
                
                <div style={{ padding: '2.5rem' }}>
                    {children}
                </div>
            </main>
        </div>
    );
}

const navLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 1.5rem',
    color: isActive ? 'var(--clr-black)' : 'var(--clr-gray-text)',
    backgroundColor: isActive ? 'var(--clr-gold-theme)' : 'transparent',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: isActive ? '600' : '500',
    transition: 'all 0.2s ease',
    borderLeft: isActive ? '4px solid var(--clr-gold-dark)' : '4px solid transparent'
});
