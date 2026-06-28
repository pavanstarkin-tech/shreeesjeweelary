import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useCart } from '../contexts/CartContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Phone, 
    MapPin, 
    Mail, 
    CheckCircle, 
    Award, 
    ShieldCheck,
    Wrench,
    ArrowUp,
    Send,
    Menu,
    X,
    ShoppingCart
} from 'lucide-react';

const Layout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const currentPath = location.pathname;
    
    const { currentUser, userRole } = useAuth();
    const { settings } = useSettings();
    const { cartCount } = useCart();

    const [isScrolled, setIsScrolled] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/');
            setIsMobileMenuOpen(false);
        } catch (error) {
            console.error("Error logging out", error);
        }
    };

    // Scroll listener for shrinking header and show scroll-to-top
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }

            if (window.scrollY > 300) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Scroll to top on route change and close mobile menu
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIsMobileMenuOpen(false);
    }, [currentPath]);

    const handleScrollToTop = (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (newsletterEmail) {
            alert(`Thank you! ${newsletterEmail} has been subscribed to our exclusive luxury catalog updates.`);
            setNewsletterEmail('');
        }
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Collection', path: '/shop' },
        { name: 'Try-On', path: '/try-on' }
    ];

    if (currentPath === '/try-on') {
        return (
            <main className="snap-fullscreen-app">
                {children}
            </main>
        );
    }

    return (
        <>
            {/* Header Area Start */}
            <header 
                className={`premium-navbar-wrapper ${isScrolled ? 'scrolled' : ''}`}
            >
                <div className="premium-navbar">
                    <div className="navbar-logo">
                        <Link to="/">
                            <img 
                                src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" 
                                alt="Shree Satyanarayan Logo" 
                                className="img-fluid" 
                            />
                        </Link>
                    </div>

                    <nav className={`navbar-links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
                        <ul>
                            {navLinks.map((link) => (
                                <li key={link.name}>
                                    {link.path.includes('#') ? (
                                        <a 
                                            href={link.path} 
                                            className={currentPath === link.path ? 'active' : ''}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            {link.name}
                                        </a>
                                    ) : (
                                        <Link 
                                            to={link.path} 
                                            className={currentPath === link.path ? 'active' : ''}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            {link.name}
                                            {currentPath === link.path && (
                                                <motion.span 
                                                    layoutId="activeNavIndicator"
                                                    style={{
                                                    position: 'absolute',
                                                    bottom: 0,
                                                    left: '20%',
                                                    right: '20%',
                                                    height: '2px',
                                                    backgroundColor: '#dfaa43',
                                                    borderRadius: '2px'
                                                }}
                                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                            />
                                            )}
                                        </Link>
                                    )}
                                </li>
                            ))}

                            {!currentUser ? (
                                <li>
                                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
                                </li>
                            ) : (
                                <>
                                    {userRole === 'admin' && (
                                        <li>
                                            <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--clr-gold-theme)' }}>Admin</Link>
                                        </li>
                                    )}
                                    <li>
                                        <Link to="/account" onClick={() => setIsMobileMenuOpen(false)}>My Account</Link>
                                    </li>
                                    <li>
                                        <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Logout</a>
                                    </li>
                                </>
                            )}
                            <li className="d-flex align-items-center">
                                <Link to="/cart" onClick={() => setIsMobileMenuOpen(false)} className="position-relative d-inline-flex align-items-center">
                                    <ShoppingCart size={20} />
                                    {cartCount > 0 && (
                                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <div className="d-flex align-items-center gap-3">
                        <div className="navbar-contact d-none d-sm-block">
                            <a href={`tel:${settings?.contact?.phone || '+919861370022'}`}>
                                <Phone size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '6px' }} />
                                <span style={{ verticalAlign: 'middle' }}>{settings?.contact?.phone || '+91 9861370022'}</span>
                            </a>
                        </div>
                        
                        {/* Live Gold Rate (Optional Header Badge) */}
                        {settings?.goldRate22k && (
                            <div className="d-none d-md-flex flex-column align-items-end text-end ms-3 me-3" style={{ fontSize: '0.8rem', lineHeight: '1.2' }}>
                                <span className="text-muted">Live 22K:</span>
                                <strong className="text-gold" style={{ color: 'var(--clr-gold-theme)' }}>₹{settings.goldRate22k}/g</strong>
                            </div>
                        )}
                        
                        {/* Mobile Menu Toggle */}
                        <button 
                            className="mobile-menu-toggle d-lg-none"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            aria-label="Toggle navigation"
                            style={{ background: 'transparent', border: 'none', color: '#cca450', cursor: 'pointer', padding: '0' }}
                        >
                            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </header>
            {/* Header Area End */}

            {/* Search Box Area Start */}
            <div className="body-popup-modal-area">
                <span className="modal-close"><img src="/assets/img/cancel.png" alt="Close" className="img-fluid" /></span>
                <div className="modal-container d-flex">
                    <div className="search-box-area">
                        <div className="search-box-form">
                            <form action="#" method="post">
                                <input type="search" placeholder="type keyword and hit enter" />
                                <button className="btn" type="button"><i className="fa fa-search"></i></button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            {/* Search Box Area End */}

            {/* Children Elements */}
            <main 
                style={{ minHeight: '80vh' }} 
                className={['/cart', '/checkout', '/account', '/admin'].includes(currentPath) ? 'bg-luxury-dark' : ''}
            >
                {children}
            </main>

            {/* Luxury Footer Start */}
            <footer className="luxury-footer">
                <div className="container">
                    <div className="row">
                        {/* Column 1: Brand & Logo */}
                        <div className="col-lg-4 col-md-6 footer-col">
                            <div className="footer-logo">
                                <Link to="/">
                                    <img 
                                        src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" 
                                        alt="Shree Satyanarayan Logo" 
                                    />
                                </Link>
                            </div>
                            <p className="footer-desc">
                                Replicating the grandeur of heritage craftsmanship since generations. Shree Satyanarayan Jewellers crafts custom masterpieces in purity, elegance, and timeless beauty.
                            </p>
                            <div className="footer-social-links">
                                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-icon-btn">
                                    <i className="fa fa-facebook"></i>
                                </a>
                                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icon-btn">
                                    <i className="fa fa-instagram"></i>
                                </a>
                                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-icon-btn">
                                    <i className="fa fa-twitter"></i>
                                </a>
                            </div>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div className="col-lg-2 col-md-6 col-6 footer-col">
                            <h3 className="footer-col-title">Exquisite Links</h3>
                            <ul className="footer-links-list">
                                <li><Link to="/">Home</Link></li>
                                <li><Link to="/shop">Collections</Link></li>
                                <li><Link to="/try-on">Virtual Try-On</Link></li>
                                <li><a href="/#get-in-touch-section">Consultation</a></li>
                            </ul>
                        </div>

                        {/* Column 3: Contact details */}
                        <div className="col-lg-3 col-md-6 col-6 footer-col">
                            <h3 className="footer-col-title">Showroom Location</h3>
                            <ul className="footer-links-list">
                                <li className="d-flex gap-2 text-white-50" style={{ fontSize: '13.5px', marginBottom: '15px' }}>
                                    <MapPin size={18} className="text-gold" style={{ flexShrink: 0, color: '#dfaa43' }} />
                                    <span>{settings?.contact?.address || 'Main Market, Sector 1, City Center, 560001'}</span>
                                </li>
                                <li className="d-flex gap-2 text-white-50" style={{ fontSize: '13.5px', marginBottom: '15px' }}>
                                    <Phone size={18} className="text-gold" style={{ flexShrink: 0, color: '#dfaa43' }} />
                                    <span>{settings?.contact?.phone || '+91 98613 70022'}</span>
                                </li>
                                <li className="d-flex gap-2 text-white-50" style={{ fontSize: '13.5px' }}>
                                    <Mail size={18} className="text-gold" style={{ flexShrink: 0, color: '#dfaa43' }} />
                                    <span>{settings?.contact?.email || 'info@shreesatyanarayan.com'}</span>
                                </li>
                            </ul>
                        </div>

                        {/* Column 4: Newsletter */}
                        <div className="col-lg-3 col-md-6 footer-col">
                            <h3 className="footer-col-title">Luxury Dispatch</h3>
                            <p className="footer-desc" style={{ marginBottom: '15px' }}>
                                Subscribe to receive early invitations to new collection launches and design guides.
                            </p>
                            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                                <input 
                                    type="email" 
                                    placeholder="Enter your email address" 
                                    className="newsletter-input"
                                    value={newsletterEmail}
                                    onChange={(e) => setNewsletterEmail(e.target.value)}
                                    required
                                />
                                <button type="submit" className="newsletter-btn">
                                    <Send size={14} />
                                </button>
                            </form>
                            <div className="trust-badges-row">
                                <div className="trust-badge-item">
                                    <Award size={12} />
                                    <span>BIS 916 HALLMARKED</span>
                                </div>
                                <div className="trust-badge-item">
                                    <ShieldCheck size={12} />
                                    <span>100% CERTIFIED</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="footer-divider-container">
                        <div className="footer-divider" />
                    </div>

                    {/* Bottom Row */}
                    <div className="footer-bottom-row">
                        <p className="copyright-text">
                            &copy; {new Date().getFullYear()} Shree Satyanarayan Jewellers. All rights reserved.
                        </p>
                        <div className="footer-secondary-links">
                            <a href="#privacy">Privacy Policy</a>
                            <a href="#terms">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>
            {/* Luxury Footer End */}

            {/* Floating Action Buttons */}
            {settings?.whatsapp?.enabled && settings?.whatsapp?.number && (
                <a 
                    href={`https://wa.me/${settings.whatsapp.number}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="fab-whatsapp"
                >
                    <i className="fa fa-whatsapp"></i>
                </a>
            )}
            

    
            {/* Scroll to Top Start */}
            <a 
                href="#" 
                onClick={handleScrollToTop}
                className={`scrolltotop ${showScrollTop ? 'show' : ''}`}
            >
                <ArrowUp size={20} />
            </a>
            {/* Scroll to Top End */}
        </>
    );
};

export default Layout;
