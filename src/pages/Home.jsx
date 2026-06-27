import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView, animate } from 'framer-motion';
import { 
    Award, 
    CheckCircle, 
    Clock, 
    Wrench, 
    ShieldCheck, 
    Sparkles, 
    Compass, 
    Mail, 
    Phone, 
    MapPin, 
    Star, 
    ShoppingBag, 
    Send, 
    ArrowDown,
    Heart,
    Eye
} from 'lucide-react';

import ringsImg from '../assets/chetogerys/rings.png';
import necklessImg from '../assets/chetogerys/neckless.png';
import earringsImg from '../assets/chetogerys/earrings.png';
import banglesImg from '../assets/chetogerys/bangles.png';

import haralu1 from '../assets/jeweelary-defults/haralu (1).png';
import haralu2 from '../assets/jeweelary-defults/haralu (2).png';
import haralu3 from '../assets/jeweelary-defults/haralu (3).png';
import haralu4 from '../assets/jeweelary-defults/haralu (4).png';
import bangles1 from '../assets/jeweelary-defults/bangles (1).png';
import bangles2 from '../assets/jeweelary-defults/bangles (2).png';
import bangles3 from '../assets/jeweelary-defults/bangles (3).png';
import bangles4 from '../assets/jeweelary-defults/bangles (4).png';
import earrings1 from '../assets/jeweelary-defults/earrings (1).png';
import earrings2 from '../assets/jeweelary-defults/earrings (2).png';
import earrings3 from '../assets/jeweelary-defults/earrings (3).png';
import earrings4 from '../assets/jeweelary-defults/earrings (4).png';
import earrings5 from '../assets/jeweelary-defults/earrings (5).png';
import earrings6 from '../assets/jeweelary-defults/earrings (6).png';
import rings1 from '../assets/jeweelary-defults/rings (1).png';
import rings2 from '../assets/jeweelary-defults/rings (2).png';
import rings3 from '../assets/jeweelary-defults/rings (3).png';
import rings4 from '../assets/jeweelary-defults/rings (4).png';
import navaratnas1 from '../assets/jeweelary-defults/navaratnas (1).png';
import navaratnas2 from '../assets/jeweelary-defults/navaratnas (2).png';
import navaratnas3 from '../assets/jeweelary-defults/navaratnas (3).png';
import navaratnas4 from '../assets/jeweelary-defults/navaratnas (4).png';
import model1 from '../assets/jeweelary-defults/model (1).png';
import model2 from '../assets/jeweelary-defults/model (2).png';
import model3 from '../assets/jeweelary-defults/model (3).png';
import model4 from '../assets/jeweelary-defults/model (4).png';

// Count-up Statistics Subcomponent
const StatCounter = ({ from = 0, to, suffix = "", decimals = 0 }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    useEffect(() => {
        if (isInView && ref.current) {
            const controls = animate(from, to, {
                duration: 2.2,
                ease: [0.16, 1, 0.3, 1],
                onUpdate: (latest) => {
                    ref.current.textContent = latest.toFixed(decimals) + suffix;
                }
            });
            return () => controls.stop();
        }
    }, [isInView, from, to, suffix, decimals]);

    return <span ref={ref}>{from}{suffix}</span>;
};

// Skeleton Card Placeholder Component
const SkeletonCard = () => {
    return (
        <div className="skeleton-card">
            <div className="skeleton-img" />
            <div className="skeleton-text" />
            <div className="skeleton-text short" />
        </div>
    );
};

// Reusable Luxury Product Card Component
const ProductCard = ({ product, category, size = "" }) => {
    const cardRef = useRef(null);
    const [wishlisted, setWishlisted] = useState(false);

    const handleMouseMove = (e) => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const xc = rect.width / 2;
        const yc = rect.height / 2;
        const rotateX = (yc - y) / 18; // Max ~6 degrees
        const rotateY = (x - xc) / 18;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px) scale(1.03)`;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    };

    const handleMouseLeave = () => {
        const card = cardRef.current;
        if (!card) return;
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)`;
    };

    const getOriginalPrice = (priceStr) => {
        try {
            const num = parseInt(priceStr.replace(/[^0-9]/g, ''));
            const original = Math.round(num * 1.15 / 1000) * 1000;
            return "₹" + original.toLocaleString('en-IN');
        } catch (e) {
            return "";
        }
    };

    const handleWishlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlisted(!wishlisted);
    };

    const handleActionClick = (e, action) => {
        e.preventDefault();
        e.stopPropagation();
        alert(`${action} triggered for: ${product.name}`);
    };

    const badgeText = product.id % 3 === 0 ? "NEW" : (product.id % 3 === 1 ? "BESTSELLER" : "LIMITED");

    return (
        <div 
            ref={cardRef}
            className="mockup-product-card"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div className="card-shimmer-glow" />
            
            <div className="mockup-card-img-wrap">
                <div className="card-shine-sweep" />
                
                <span className="glass-badge-gold">{badgeText}</span>
                
                <button className="card-wishlist-btn-glass" onClick={handleWishlistClick}>
                    <Heart size={16} fill={wishlisted ? "#e53e3e" : "none"} style={{ color: wishlisted ? "#e53e3e" : "#fff" }} />
                </button>
                
                <img 
                    src={product.image} 
                    alt={product.name} 
                    className="mockup-card-img" 
                />
                
                <div className="quick-actions-overlay">
                    <button 
                        className="action-btn-circle" 
                        title="Virtual Try On" 
                        onClick={(e) => handleActionClick(e, "Virtual Try On")}
                        style={{ width: 'auto', padding: '0 20px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12px', gap: '6px' }}
                    >
                        <i className="fa fa-camera"></i> Try On
                    </button>
                </div>
                
                <div className="mockup-card-rating-overlay" style={{ position: 'absolute', bottom: '10px', right: '15px', zIndex: 10, display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: '12px' }}>
                    <span className="rating-stars" style={{ color: '#dfaa43', fontSize: '12px', display: 'flex', alignItems: 'center' }}>
                        <i className="fa fa-star" />
                    </span>
                    <span className="rating-val" style={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}>{product.rating || "4.9"}</span>
                </div>
            </div>
            
            <div className="mockup-card-info" style={{ height: '25%', padding: '12px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '8px' }}>
                    <h3 className="mockup-card-name" style={{ margin: 0, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', textAlign: 'left' }}>{product.name}</h3>
                </div>
                
                <div className="mockup-card-price-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <div className="price-details-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <div className="price-amount-row" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span className="price-amount-gold" style={{ fontSize: '18px', fontWeight: 'bold', color: '#1c1a17' }}>{product.price}</span>
                            <span className="price-original-strike" style={{ fontSize: '12px', color: '#a0aec0', textDecoration: 'line-through' }}>{getOriginalPrice(product.price)}</span>
                        </div>
                    </div>
                    <Link to="/shop" className="card-cta-btn-circle" style={{ width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#cca450', borderRadius: '50%', color: '#0d0d0d' }}>
                        <i className="fa fa-shopping-bag"></i>
                    </Link>
                </div>
            </div>
        </div>
    );
};

const Home = () => {
    // Popup Banner State
    const [showPopup, setShowPopup] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    const handleTabChange = (tab) => {
        if (tab === activeTab) return;
        setIsLoading(true);
        setActiveTab(tab);
        setTimeout(() => {
            setIsLoading(false);
        }, 500);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowPopup(true);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    // Global Cursor coordinates
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Collections Categories Data
    const categoryProducts = {
        "Necklaces & Haraalu": [
            { id: 101, name: "Royal Heritage Necklace", rating: "4.9", price: "₹1,25,000", image: haralu1 },
            { id: 102, name: "Traditional Gold Set", rating: "4.9", price: "₹98,000", image: haralu2 },
            { id: 103, name: "Bridal Collection", rating: "4.9", price: "₹2,15,000", image: haralu3 },
            { id: 104, name: "Classic Design", rating: "4.9", price: "₹85,000", image: haralu4 },
            { id: 105, name: "Modern Elegance", rating: "4.9", price: "₹1,45,000", image: haralu1 },
            { id: 106, name: "Designer Special", rating: "4.9", price: "₹1,85,000", image: haralu2 },
            { id: 107, name: "Premium Gold", rating: "4.9", price: "₹1,68,000", image: haralu3 },
            { id: 108, name: "Exclusive Range", rating: "4.9", price: "₹2,45,000", image: haralu4 }
        ],
        "Gold Bangles": [
            { id: 201, name: "Traditional Kada Bangle", rating: "4.8", price: "₹82,000", image: bangles1 },
            { id: 202, name: "Sleek Filigree Bangle", rating: "4.9", price: "₹68,000", image: bangles2 },
            { id: 203, name: "Heavy Antique Bangle", rating: "4.7", price: "₹1,15,000", image: bangles3 },
            { id: 204, name: "Divine Temple Bangle", rating: "4.9", price: "₹95,000", image: bangles4 }
        ],
        "Earrings": [
            { id: 301, name: "Floral Jhumka Earrings", rating: "4.9", price: "₹45,000", image: earrings1 },
            { id: 302, name: "Royal Chandbali Drops", rating: "4.8", price: "₹62,000", image: earrings2 },
            { id: 303, name: "Traditional Gold Studs", rating: "4.9", price: "₹38,000", image: earrings3 },
            { id: 304, name: "Elegant Dangler Earrings", rating: "4.7", price: "₹52,000", image: earrings4 },
            { id: 305, name: "Antique Emerald Jhumkas", rating: "4.9", price: "₹85,000", image: earrings5 },
            { id: 306, name: "Classic Pearl Studs", rating: "4.8", price: "₹48,000", image: earrings6 }
        ],
        "Rings": [
            { id: 401, name: "Luxury Diamond Ring", rating: "4.9", price: "₹55,000", image: rings1 },
            { id: 402, name: "Royal Bridal Ring Set", rating: "4.9", price: "₹1,10,000", image: rings2 },
            { id: 403, name: "Solitaire Gold Ring", rating: "4.8", price: "₹85,000", image: rings3 },
            { id: 404, name: "Vintage Band Ring", rating: "4.7", price: "₹45,000", image: rings4 }
        ],
        "Navarathnas": [
            { id: 501, name: "Navarathna Choker Set", rating: "4.9", price: "₹1,95,000", image: navaratnas1 },
            { id: 502, name: "Gemstone Haraalu", rating: "4.8", price: "₹2,10,000", image: navaratnas2 },
            { id: 503, name: "Royal Navarathna Pendant", rating: "4.9", price: "₹1,25,000", image: navaratnas3 },
            { id: 504, name: "Classic Nine-Gem Chain", rating: "4.8", price: "₹1,65,000", image: navaratnas4 }
        ],
        "Modal Jewelry": [
            { id: 601, name: "Designer Choker Piece", rating: "4.9", price: "₹1,55,000", image: model1 },
            { id: 602, name: "Intricate Bridal Haraalu", rating: "4.9", price: "₹2,25,000", image: model2 },
            { id: 603, name: "Contemporary Gold Mesh", rating: "4.8", price: "₹1,85,000", image: model3 },
            { id: 604, name: "Fusion Kundan Set", rating: "4.9", price: "₹2,45,000", image: model4 }
        ]
    };

    const [activeTab, setActiveTab] = useState("Necklaces & Haraalu");

    // 3D Carousel Slide Details
    const collectionSlides = [
        {
            id: 1,
            title: "Bridal Sets Necklaces",
            subtitle: "Bridal",
            image: model1,
            color: "#0f0c08" // Dark bronze
        },
        {
            id: 2,
            title: "Gold Chains & Chokers",
            subtitle: "Chains",
            image: model2,
            color: "#080b0f" // Dark blue-grey
        },
        {
            id: 3,
            title: "Heritage Necklaces",
            subtitle: "Heritage",
            image: model3,
            color: "#0a0a0a" // Charcoal black
        },
        {
            id: 4,
            title: "Traditional Gold Bangles",
            subtitle: "Bangles",
            image: bangles3,
            color: "#120f0c" // Warm brown
        },
        {
            id: 5,
            title: "Royal Emerald Sets",
            subtitle: "Royal",
            image: navaratnas3,
            color: "#070c08" // Deep forest green
        }
    ];

    const [activeSlide, setActiveSlide] = useState(0);

    // Carousel Autoplay Timer
    useEffect(() => {
        const slideTimer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % collectionSlides.length);
        }, 5000);
        return () => clearInterval(slideTimer);
    }, [collectionSlides.length]);

    const getSlideClass = (index) => {
        const total = collectionSlides.length;
        if (index === activeSlide) return "active";
        if (index === (activeSlide - 1 + total) % total) return "prev";
        if (index === (activeSlide + 1) % total) return "next";
        if (index === (activeSlide - 2 + total) % total) return "far-prev";
        if (index === (activeSlide + 2) % total) return "far-next";
        return "";
    };

    // Best Sellers Data
    const bestSellers = [
        {
            id: 701,
            name: "Royal Heritage Choker",
            category: "NECKLACES & HARAALU",
            price: "₹1,85,000",
            image: haralu4,
            rating: "4.9",
            soldCount: 124
        },
        {
            id: 702,
            name: "Sleek Filigree Kada",
            category: "GOLD BANGLES",
            price: "₹95,000",
            image: bangles2,
            rating: "4.8",
            soldCount: 86
        },
        {
            id: 703,
            name: "Diamond Floral Studs",
            category: "EARRINGS",
            price: "₹58,000",
            image: earrings4,
            rating: "4.9",
            soldCount: 95
        }
    ];



    // New Arrivals Data (Staggered height configurations)
    const newArrivals = [
        {
            id: 801,
            name: "Royal Bridal Ring Set",
            category: "RINGS",
            price: "₹1,10,000",
            image: rings2,
            date: "June 25, 2026",
            size: "tall"
        },
        {
            id: 802,
            name: "Divine Temple Bangle",
            category: "GOLD BANGLES",
            price: "₹95,000",
            image: bangles4,
            date: "June 24, 2026",
            size: "medium"
        },
        {
            id: 803,
            name: "Traditional Gold Set",
            category: "NECKLACES & HARAALU",
            price: "₹98,000",
            image: haralu2,
            date: "June 22, 2026",
            size: "tall"
        },
        {
            id: 804,
            name: "Royal Chandbali Drops",
            category: "EARRINGS",
            price: "₹62,000",
            image: earrings2,
            date: "June 20, 2026",
            size: "medium"
        },
        {
            id: 805,
            name: "Premium Gold Haram",
            category: "NECKLACES & HARAALU",
            price: "₹1,68,000",
            image: haralu3,
            date: "June 18, 2026",
            size: "tall"
        },
        {
            id: 806,
            name: "Traditional Kada Bangle",
            category: "GOLD BANGLES",
            price: "₹82,000",
            image: bangles1,
            date: "June 15, 2026",
            size: "medium"
        }
    ];

    // Why Choose Us Info
    const whyChooseList = [
        { 
            icon: <Award size={26} />, 
            title: "Certified Jewellery", 
            desc: "Every single diamond and precious gem is fully authenticated by prestigious global grading laboratories." 
        },
        { 
            icon: <CheckCircle size={26} />, 
            title: "BIS Hallmark", 
            desc: "100% guarantee on metal purity. Every item holds the official Indian Government BIS 916 Hallmark certification." 
        },
        { 
            icon: <Wrench size={26} />, 
            title: "Lifetime Service", 
            desc: "We stand by our creations forever. Complimentary professional polishing, resizing, and inspections for life." 
        },
        { 
            icon: <Clock size={26} />, 
            title: "Trusted Legacy", 
            desc: "Valued since generations. Shree Satyanarayan is built on an unshakeable pillars of trust and fair transparent practices." 
        },
        { 
            icon: <ShieldCheck size={26} />, 
            title: "Secure Purchase", 
            desc: "Insured door-to-door delivery, secure online transaction gateways, and hassle-free return assurances." 
        },
        { 
            icon: <Compass size={26} />, 
            title: "Custom Designs", 
            desc: "Bring your dream jewellery to life. Design hand-in-hand with our veteran designers and sketch artisans." 
        }
    ];

    // Testimonial Data
    const testimonials = [
        {
            id: 1,
            name: "Aishwarya Rai",
            rating: 5,
            text: "The custom bridal choker created by Shree Satyanarayan Jewellers was the absolute crowning piece of my wedding day. The precision, heavy weight, and pure antique finish were breathtaking. Outstanding royal customer service!",
            image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop",
            location: "Mumbai"
        },
        {
            id: 2,
            name: "Vikramaditya Rathore",
            rating: 5,
            text: "We have bought gold bangles and neckpieces from them for over 25 years. Their dedication to BIS Hallmarking standards and extreme transparency in pricing makes them our absolute family jeweler.",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
            location: "Rajasthan"
        },
        {
            id: 3,
            name: "Priyanka Sen",
            rating: 5,
            text: "The Virtual Try-On studio on the website is incredible, but seeing the physical design in the showroom blew me away. The artisans customized my necklace lengths to fit exactly how I wanted. Professionalism at its peak.",
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
            location: "Bengaluru"
        }
    ];

    const [activeTestimonial, setActiveTestimonial] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [testimonials.length]);

    // Instagram pics list
    const instagramPics = [
        { id: 1, image: rings2, name: "Bridal Set", price: "₹2,15,000" },
        { id: 2, image: haralu4, name: "Heritage Choker", price: "₹1,85,000" },
        { id: 3, image: navaratnas1, name: "Emerald Haram", price: "₹2,45,000" },
        { id: 4, image: bangles2, name: "Kada Bangles", price: "₹95,000" },
        { id: 5, image: earrings2, name: "Chandbali Drops", price: "₹1,68,000" }
    ];

    return (
        <>
            {/* Pointer glow for dark sections */}
            <div 
                className="custom-cursor-glow"
                style={{
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`
                }}
            />

            {/* Promotional Popup Start */}
            <AnimatePresence>
                {showPopup && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="promo-popup-overlay" 
                        onClick={() => setShowPopup(false)}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 50, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 50, opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="promo-popup-content" 
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button className="promo-popup-close" onClick={() => setShowPopup(false)}>
                                &times;
                            </button>
                            <img 
                                src="https://i.ibb.co/5xGNVSjY/3bc82e9a-2e23-480b-b9d4-8b9a7c54f424.jpg" 
                                alt="Special Promotion" 
                                className="promo-popup-img" 
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Promotional Popup End */}

            {/* == Cinematic Hero Section Start == */}
            <section id="premium-hero">
                <div className="hero-overlay"></div>
                
                {/* Floating SVG Sparkle Particles */}
                <div className="hero-particles">
                    {[...Array(6)].map((_, i) => (
                        <div 
                            key={i} 
                            className="particle"
                            style={{
                                width: `${Math.random() * 8 + 4}px`,
                                height: `${Math.random() * 8 + 4}px`,
                                top: `${Math.random() * 80 + 10}%`,
                                left: `${Math.random() * 90 + 5}%`,
                                animationDelay: `${i * 1.5}s`,
                                animationDuration: `${12 + Math.random() * 8}s`
                            }}
                        />
                    ))}
                </div>

                <div className="hero-content">
                    <motion.div 
                        initial={{ opacity: 0, y: -40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        className="hero-logo-box"
                    >
                        <img 
                            src="https://i.ibb.co/whdx8Gg6/Screenshot-2026-05-12-090908-removebg-preview.png" 
                            alt="Shree Satyanarayan Logo" 
                            className="hero-logo" 
                        />
                    </motion.div>
                    
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="hero-title"
                    >
                        Shree Satyanarayan Jewellers
                    </motion.h1>
                    
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="hero-subtitle"
                    >
                        Exquisite Jewelry Crafted with Timeless Elegance
                    </motion.p>
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <Link to="/shop" className="hero-btn shimmer-btn-container">Explore Collection</Link>
                    </motion.div>
                </div>

                {/* Scroll Down Indicator */}
                <div className="scroll-indicator-wrap">
                    <span className="scroll-indicator-text">scroll</span>
                    <div className="scroll-indicator-line"></div>
                </div>
            </section>
            {/* == Premium Hero Section End == */}

            {/* Animated Statistics fold */}
            <div className="hero-stats-row">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-3 col-md-6 col-6">
                            <div className="stat-card">
                                <div className="stat-number">
                                    <StatCounter to={15} suffix="+" />
                                </div>
                                <div className="stat-label">Years of Legacy</div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6 col-6">
                            <div className="stat-card">
                                <div className="stat-number">
                                    <StatCounter to={5000} suffix="+" />
                                </div>
                                <div className="stat-label">Patrons Valued</div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6 col-6">
                            <div className="stat-card">
                                <div className="stat-number">
                                    <StatCounter to={1200} suffix="+" />
                                </div>
                                <div className="stat-label">Masterpiece Designs</div>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6 col-6">
                            <div className="stat-card">
                                <div className="stat-number">
                                    <StatCounter to={4.9} decimals={1} suffix="★" />
                                </div>
                                <div className="stat-label">Trust Rating</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Redesigned 1: Our Collections Category Grid */}
            <section id="category-grid-section" className="bg-cream-gradient">
                <div className="container-fluid" style={{ width: '80%', margin: '0 auto' }}>
                    {/* Section Header */}
                    <div className="row">
                        <div className="col-lg-12 text-center">
                            <div className="section-title-mockup">
                                <h2>Our Collections</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Explore our curated collections of fine gold jewelry designed for every occasion.</p>
                            </div>
                        </div>
                    </div>

                    {/* Category Tabs Switcher with sliding background */}
                    <div className="row mb-5">
                        <div className="col-lg-12">
                            <div className="category-tabs-wrapper">
                                {Object.keys(categoryProducts).map((tab) => (
                                    <button
                                        key={tab}
                                        className={`category-tab-btn ${activeTab === tab ? 'active' : ''}`}
                                        onClick={() => handleTabChange(tab)}
                                        style={{ position: 'relative' }}
                                    >
                                        {activeTab === tab && (
                                            <motion.div 
                                                layoutId="activeTabBackground"
                                                className="active-tab-bg"
                                                style={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    left: 0,
                                                    right: 0,
                                                    bottom: 0,
                                                    backgroundColor: '#dfaa43',
                                                    borderRadius: '40px',
                                                    zIndex: 1
                                                }}
                                                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                                            />
                                        )}
                                        <span style={{ zIndex: 2, position: 'relative', color: activeTab === tab ? '#fff' : 'inherit' }}>
                                            {tab}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Category Products Grid with AnimatePresence layout transitions */}
                    <div className="row">
                        <AnimatePresence mode="popLayout">
                            {isLoading ? (
                                [...Array(4)].map((_, index) => (
                                    <div key={`skel-col-${index}`} className="col-lg-3 col-md-6 col-sm-6 mb-4">
                                        <SkeletonCard />
                                    </div>
                                ))
                            ) : (
                                (categoryProducts[activeTab] || []).map((product, index) => (
                                    <motion.div 
                                        layout
                                        key={product.id}
                                        initial={{ opacity: 0, y: 40 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                        transition={{ duration: 0.6, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                                        className="col-lg-3 col-md-6 col-sm-6 mb-4"
                                    >
                                        <ProductCard product={product} category={activeTab} />
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Explore All Button */}
                    <div className="row mt-5">
                        <div className="col-lg-12 text-center">
                            <Link to="/shop" className="explore-all-btn-gold shimmer-btn-container">
                                Explore All Collections
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Redesigned 2: Special Collections Carousel (Draggable 3D Carousel) */}
            <section 
                id="collections-slider-section" 
                style={{ 
                    backgroundColor: collectionSlides[activeSlide]?.color || '#faf8f5',
                    transition: 'background-color 1s ease'
                }}
            >
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2 style={{ color: '#dfaa43' }}>Special Collections</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line" style={{ backgroundColor: '#dfaa43', opacity: 0.3 }}></span>
                                    <Sparkles className="divider-icon" size={12} style={{ color: '#dfaa43' }} />
                                    <span className="divider-line" style={{ backgroundColor: '#dfaa43', opacity: 0.3 }}></span>
                                </div>
                                <p className="subtitle-gray" style={{ color: '#cbd5e1' }}>Immerse yourself in our premium selections featuring artistic heritage craftsmanship.</p>
                            </div>
                        </div>
                    </div>

                    {/* 3D Carousel Track */}
                    <div className="row justify-content-center">
                        <div className="col-lg-10">
                            <div className="carousel-3d-wrapper">
                                <motion.div 
                                    drag="x"
                                    dragConstraints={{ left: 0, right: 0 }}
                                    onDragEnd={(e, info) => {
                                        const threshold = 80;
                                        if (info.offset.x > threshold) {
                                            setActiveSlide((prev) => (prev - 1 + collectionSlides.length) % collectionSlides.length);
                                        } else if (info.offset.x < -threshold) {
                                            setActiveSlide((prev) => (prev + 1) % collectionSlides.length);
                                        }
                                    }}
                                    className="carousel-3d-track"
                                >
                                    {collectionSlides.map((slide, idx) => {
                                        const slideClass = getSlideClass(idx);
                                        return (
                                            <div
                                                key={slide.id}
                                                className={`carousel-3d-card ${slideClass}`}
                                                onClick={() => {
                                                    if (slideClass === "prev" || slideClass === "next") {
                                                        setActiveSlide(idx);
                                                    }
                                                }}
                                            >
                                                <img src={slide.image} alt={slide.title} className="carousel-card-img" />
                                                {slideClass === "active" && (
                                                    <div className="carousel-card-overlay-text">
                                                        <span className="styling-label">{slide.subtitle.toUpperCase()} COLLECTION</span>
                                                        <h3 className="styling-title">{slide.title}</h3>
                                                        <div className="carousel-details-banner">
                                                            <div className="banner-text">
                                                                <h4>Handcrafted Gold</h4>
                                                                <span>SHOP THE STYLE</span>
                                                            </div>
                                                            <Link to="/shop" className="banner-arrow-btn">
                                                                <i className="fa fa-angle-right"></i>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </motion.div>
                            </div>

                            {/* Dots Navigation */}
                            <div className="carousel-dots-wrapper">
                                {collectionSlides.map((_, idx) => (
                                    <button
                                        key={idx}
                                        className={`carousel-dot ${activeSlide === idx ? 'active' : ''}`}
                                        onClick={() => setActiveSlide(idx)}
                                    ></button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Redesigned 3: Our Best Sellers (Spotlight dark background) */}
            <section id="best-sellers-section">
                {/* Floating ambient glow spheres */}
                <div className="gold-glow-orb orb-left" />
                <div className="gold-glow-orb orb-right" />

                <div className="container ruby-container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2 style={{ color: '#dfaa43' }}>Our Best Sellers</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line" style={{ backgroundColor: '#dfaa43' }}></span>
                                    <Sparkles className="divider-icon" size={12} style={{ color: '#dfaa43' }} />
                                    <span className="divider-line" style={{ backgroundColor: '#dfaa43' }}></span>
                                </div>
                                <p className="subtitle-gray" style={{ color: '#a0aec0' }}>Our most coveted signature creations, cherished by patrons worldwide.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row justify-content-center">
                        {isLoading ? (
                            [...Array(3)].map((_, index) => (
                                <div key={`skel-best-${index}`} className="col-lg-4 col-md-4 col-12 mb-4">
                                    <SkeletonCard />
                                </div>
                            ))
                        ) : (
                            bestSellers.map((product) => (
                                <div key={product.id} className="col-lg-4 col-md-4 col-12 mb-4">
                                    <ProductCard product={product} category={product.category} />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Redesigned 4: New Arrivals (Staggered Masonry Layout) */}
            <section id="new-arrivals-section" className="bg-cream-gradient">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center">
                            <div className="section-title-mockup">
                                <h2>New Arrivals</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Be the first to explore our latest handcrafted designs and seasonal releases.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row mt-4">
                        <div className="col-lg-12">
                            <div className="masonry-grid-container">
                                {isLoading ? (
                                    [...Array(6)].map((_, index) => (
                                        <div key={`skel-arr-${index}`} className="new-arrival-masonry-item">
                                            <SkeletonCard />
                                        </div>
                                    ))
                                ) : (
                                    newArrivals.map((product, idx) => (
                                        <motion.div 
                                            key={product.id}
                                            initial={{ opacity: 0, y: 40 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true, margin: "-100px" }}
                                            transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                                            className="new-arrival-masonry-item"
                                        >
                                            <ProductCard product={product} category={product.category} size={product.size} />
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Redesigned 5: Why Choose Us Section (Certified Luxury Badges) */}
            <section id="why-choose-us-section" className="bg-white">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Why Shree Satyanarayan</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">We believe purchasing fine jewellery is a milestone. We ensure the security and purity of your investment.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        {whyChooseList.map((item, idx) => (
                            <div key={idx} className="col-lg-4 col-md-6 mb-4">
                                <motion.div 
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-50px" }}
                                    transition={{ duration: 0.6, delay: idx * 0.08 }}
                                    className="why-choose-card"
                                >
                                    <div className="why-choose-icon-box">
                                        {item.icon}
                                    </div>
                                    <h3>{item.title}</h3>
                                    <p>{item.desc}</p>
                                </motion.div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Redesigned 6: Customer Experience (Luxury Testimonials) */}
            <section id="customer-experience-section" className="bg-cream-gradient">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Patron Testimonials</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Hear from our esteemed clientele about their customized designs and purchase journey.</p>
                            </div>
                        </div>
                    </div>

                    <div className="testimonial-carousel-container">
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={activeTestimonial}
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                className="testimonial-card"
                            >
                                <div className="testimonial-stars">
                                    {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                                        <i key={i} className="fa fa-star" />
                                    ))}
                                </div>
                                <p className="testimonial-quote">
                                    "{testimonials[activeTestimonial].text}"
                                </p>
                                <img 
                                    src={testimonials[activeTestimonial].image} 
                                    alt={testimonials[activeTestimonial].name} 
                                    className="testimonial-avatar"
                                />
                                <h4 className="testimonial-author">{testimonials[activeTestimonial].name}</h4>
                                <div className="testimonial-verify">
                                    <CheckCircle size={10} style={{ color: '#2b6cb0' }} />
                                    <span>Verified Patron, {testimonials[activeTestimonial].location}</span>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Slider Controls */}
                        <div className="carousel-dots-wrapper" style={{ marginTop: '20px' }}>
                            {testimonials.map((_, idx) => (
                                <button
                                    key={idx}
                                    className={`carousel-dot ${activeTestimonial === idx ? 'active' : ''}`}
                                    onClick={() => setActiveTestimonial(idx)}
                                ></button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Redesigned 7: Instagram Gallery Section */}
            <section id="instagram-gallery-section" className="bg-white">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Shop the Look</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <i className="fa fa-instagram divider-icon" style={{ fontSize: '12px' }}></i>
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Follow our digital lookbook on Instagram and purchase pieces curated by our design stylists.</p>
                            </div>
                        </div>
                    </div>

                    <div className="instagram-grid">
                        {instagramPics.map((pic, index) => (
                            <motion.div 
                                key={pic.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.08 }}
                                className="instagram-item"
                            >
                                <img src={pic.image} alt={pic.name} className="instagram-img" />
                                <div className="instagram-overlay">
                                    <i className="fa fa-instagram" style={{ fontSize: '20px', marginBottom: '12px' }}></i>
                                    <h4>{pic.name}</h4>
                                    <span>{pic.price}</span>
                                    <Link to="/shop" className="instagram-shop-btn">Shop Design</Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Redesigned 8: Get In Touch (Contact Split Layout) */}
            <section id="get-in-touch-section" className="bg-ivory">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Consult Our Stylists</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Visit our main showroom or send us an inquiry for custom design consultation.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        {/* Showroom Details Column */}
                        <div className="col-lg-6 mb-5">
                            <div className="contact-info-card">
                                <h3 className="contact-card-title">Showroom Details</h3>
                                
                                <div className="info-item">
                                    <div className="info-icon">
                                        <MapPin size={18} />
                                    </div>
                                    <div className="info-text">
                                        <h4>Address</h4>
                                        <p>Shree Satyanarayan Jewellers</p>
                                        <p>Main Market, Sector 1, City Center, 560001</p>
                                    </div>
                                </div>

                                <div className="info-item">
                                    <div className="info-icon">
                                        <Phone size={18} />
                                    </div>
                                    <div className="info-text">
                                        <h4>Call / WhatsApp</h4>
                                        <p>+91 98613 70022</p>
                                        <p>+91 87654 32109</p>
                                    </div>
                                </div>

                                <div className="info-item">
                                    <div className="info-icon">
                                        <Mail size={18} />
                                    </div>
                                    <div className="info-text">
                                        <h4>Email Us</h4>
                                        <p>info@shreesatyanarayan.com</p>
                                        <p>support@shreesatyanarayan.com</p>
                                    </div>
                                </div>

                                {/* Store Hours Box */}
                                <div className="store-hours-box">
                                    <h4>Showroom Hours</h4>
                                    <div className="hours-row">
                                        <span>Monday - Saturday</span>
                                        <span>10:30 AM - 8:30 PM</span>
                                    </div>
                                    <div className="hours-row">
                                        <span>Sunday</span>
                                        <span>11:00 AM - 6:00 PM</span>
                                    </div>
                                </div>

                                {/* Google Maps Iframe */}
                                <div className="map-iframe-wrap">
                                    <iframe 
                                        title="Showroom Location"
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9264426574766!2d77.5920253!3d12.9764508!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1672c1012c5f%3A0xf6c53d1000000000!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
                                        width="100%" 
                                        height="220" 
                                        style={{ border: 0 }} 
                                        allowFullScreen="" 
                                        loading="lazy"
                                    ></iframe>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form Column */}
                        <div className="col-lg-6 mb-5">
                            <div className="contact-form-card">
                                <h3 className="contact-card-title">Send a Message</h3>
                                
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    alert("Thank you for reaching out! Our design consultants will contact you shortly.");
                                    e.target.reset();
                                }}>
                                    <div className="form-group-custom">
                                        <input 
                                            type="text" 
                                            id="contact-name" 
                                            className="form-input-custom" 
                                            placeholder=" "
                                            required 
                                        />
                                        <label className="form-label-custom" htmlFor="contact-name">FULL NAME</label>
                                    </div>

                                    <div className="form-group-custom">
                                        <input 
                                            type="tel" 
                                            id="contact-phone" 
                                            className="form-input-custom" 
                                            placeholder=" "
                                            required 
                                        />
                                        <label className="form-label-custom" htmlFor="contact-phone">PHONE NUMBER</label>
                                    </div>

                                    <div className="form-group-custom">
                                        <input 
                                            type="email" 
                                            id="contact-email" 
                                            className="form-input-custom" 
                                            placeholder=" "
                                            required 
                                        />
                                        <label className="form-label-custom" htmlFor="contact-email">EMAIL ADDRESS</label>
                                    </div>

                                    <div className="form-group-custom">
                                        <textarea 
                                            id="contact-message" 
                                            className="form-input-custom textarea-custom" 
                                            rows="4" 
                                            placeholder=" "
                                            required
                                        ></textarea>
                                        <label className="form-label-custom" htmlFor="contact-message">YOUR ENQUIRY</label>
                                    </div>

                                    <button type="submit" className="form-submit-btn-mockup shimmer-btn-container">
                                        <Send size={14} /> Submit Inquiry
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
