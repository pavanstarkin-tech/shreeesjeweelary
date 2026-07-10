import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useInView, animate } from 'framer-motion';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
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
    Eye,
    ArrowUpRight
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useSettings } from '../contexts/SettingsContext';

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
export const ProductCard = ({ product, category, size = "" }) => {
    const cardRef = useRef(null);
    const [wishlisted, setWishlisted] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const handleWishlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlisted(!wishlisted);
    };

    const handleTryOn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate('/try-on', { state: { productId: product.id } });
    };

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, 1);
        alert(`Added ${product.name} to cart!`);
    };

    return (
        <div 
            ref={cardRef}
            className={`luxury-product-card ${isHovered ? 'active' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="card-image-container">
                <span className="card-badge">{product.isNewArrival ? "NEW" : "NEW ARRIVAL"}</span>
                
                <button className="card-wishlist-button" onClick={handleWishlistClick}>
                    <Heart size={18} fill={wishlisted ? "#e53e3e" : "none"} style={{ color: wishlisted ? "#e53e3e" : "#888" }} />
                </button>
                
                <img 
                    src={product.image || product.images?.showcase} 
                    alt={product.name} 
                    className="card-image" 
                />
                
                <div className="card-hover-actions">
                    <button 
                        className="hover-action-btn" 
                        title="Add to Cart" 
                        onClick={handleAddToCart}
                    >
                        <i className="fa fa-shopping-bag"></i>
                    </button>
                    <button 
                        className="hover-action-btn" 
                        title="Virtual Try On" 
                        onClick={handleTryOn}
                    >
                        <i className="fa fa-eye"></i>
                    </button>
                </div>
            </div>
            
            <div className="card-info-container">
                <div className="card-rating">
                    <span className="stars-gold">
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                    </span>
                    <span className="rating-value">({product.rating || "4.9"})</span>
                </div>
                
                <h3 className="card-title-text" title={product.name}>{product.name}</h3>
                
                <div className="card-bottom-row">
                    <div className="card-price-section">
                        <span className="price-label">STARTING FROM</span>
                        <span className="price-value-amount">
                            {typeof product.price === 'number' ? "₹" + product.price.toLocaleString('en-IN') : product.price}
                        </span>
                    </div>
                    
                    <button 
                        onClick={handleTryOn}
                        className="card-arrow-cta"
                    >
                        <i className="fa fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};

// Reusable Bestseller Product Card Component
export const BestsellerProductCard = ({ product }) => {
    const [wishlisted, setWishlisted] = useState(false);
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const handleWishlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlisted(!wishlisted);
    };

    const handleTryOn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate('/try-on', { state: { productId: product.id } });
    };

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, 1);
        alert(`Added ${product.name} to cart!`);
    };

    // Calculate a mock sold count based on product id or orderCount to look realistic
    const soldCount = product.orderCount && product.orderCount > 0
        ? `${product.orderCount * 5}+ SOLD` 
        : `${((product.id % 5) + 2) * 100}+ SOLD`;

    return (
        <div className="bestseller-product-card">
            <div className="bestseller-img-wrap">
                <span className="bestseller-badge-hot">HOT</span>
                
                <button className="bestseller-wishlist-btn" onClick={handleWishlistClick}>
                    <Heart size={14} fill={wishlisted ? "#e53e3e" : "none"} style={{ color: wishlisted ? "#e53e3e" : "rgba(255,255,255,0.6)" }} />
                </button>
                
                <img 
                    src={product.image || product.images?.showcase} 
                    alt={product.name} 
                    className="bestseller-img" 
                />

                <div className="bestseller-hover-actions">
                    <button 
                        className="bestseller-hover-action-btn" 
                        title="Add to Cart" 
                        onClick={handleAddToCart}
                    >
                        <i className="fa fa-shopping-bag"></i>
                    </button>
                    <button 
                        className="bestseller-hover-action-btn" 
                        title="Virtual Try On" 
                        onClick={handleTryOn}
                    >
                        <i className="fa fa-eye"></i>
                    </button>
                </div>
            </div>
            
            <div className="bestseller-info">
                <div className="bestseller-rating-row">
                    <span className="bestseller-stars">
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                        <i className="fa fa-star" />
                    </span>
                    <span className="bestseller-sold-text">{soldCount}</span>
                </div>
                
                <h3 className="bestseller-title" title={product.name}>{product.name}</h3>
                <span className="bestseller-category">{product.category}</span>
                
                <div className="bestseller-bottom">
                    <div className="bestseller-price-section">
                        <span className="bestseller-price-label">STARTING FROM</span>
                        <span className="bestseller-price-val">
                            {typeof product.price === 'number' ? "₹" + product.price.toLocaleString('en-IN') : product.price}
                        </span>
                    </div>
                    
                    <button 
                        onClick={handleTryOn}
                        className="bestseller-cta-btn"
                    >
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

const Home = () => {
    const { settings } = useSettings();
    const [isLoading, setIsLoading] = useState(true);
    const [categoryProducts, setCategoryProducts] = useState({});
    const [newArrivals, setNewArrivals] = useState([]);
    const [bestSellers, setBestSellers] = useState([]);
    const [activeTab, setActiveTab] = useState("");
    const [activeStep, setActiveStep] = useState(0);

    useEffect(() => {
        const fetchFirebaseData = async () => {
            setIsLoading(true);
            try {
                const catalogSnap = await get(ref(db, 'catalog/data'));
                const ordersSnap = await get(ref(db, 'orders'));

                let allProducts = [];
                if (catalogSnap.exists()) {
                    allProducts = JSON.parse(catalogSnap.val());
                }

                // Grouped categories and new arrivals
                const grouped = {};
                const arrivals = [];
                allProducts.forEach(p => {
                    if (!grouped[p.category]) grouped[p.category] = [];
                    grouped[p.category].push(p);
                    
                    if (p.isNewArrival) {
                        arrivals.push({ ...p, size: ['tall', 'medium'][Math.floor(Math.random()*2)] });
                    }
                });
                
                setCategoryProducts(grouped);
                setNewArrivals(arrivals);
                
                if (Object.keys(grouped).length > 0) {
                    setActiveTab(Object.keys(grouped)[0]);
                }

                // Determine Best Sellers
                let bestSellersList = [];
                if (ordersSnap.exists()) {
                    const ordersData = ordersSnap.val();
                    const frequency = {};
                    Object.values(ordersData).forEach(order => {
                        if (order.items && Array.isArray(order.items)) {
                            order.items.forEach(item => {
                                const pid = item.id;
                                frequency[pid] = (frequency[pid] || 0) + (item.quantity || 1);
                            });
                        }
                    });

                    // Map frequency to products
                    const sortedProducts = allProducts
                        .map(p => ({ ...p, orderCount: frequency[p.id] || 0 }))
                        .filter(p => p.orderCount > 0)
                        .sort((a, b) => b.orderCount - a.orderCount);

                    bestSellersList = sortedProducts;
                }

                // Fallback to latest added if no orders yet
                if (bestSellersList.length === 0) {
                    // Sort by ID descending (newer additions have higher IDs)
                    const sortedByLatest = [...allProducts].sort((a, b) => b.id - a.id);
                    bestSellersList = sortedByLatest;
                }

                setBestSellers(bestSellersList);

            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchFirebaseData();
    }, []);

    const handleTabChange = (tab) => {
        if (tab === activeTab) return;
        setActiveTab(tab);
    };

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
    // (Category data fetched dynamically from Firebase)

    // 3D Carousel Slide Details
    const collectionSlides = [
        {
            id: 1,
            title: "Bridal Sets Necklaces",
            subtitle: "Bridal",
            image: haralu1,
            color: "#0f0c08" // Dark bronze
        },
        {
            id: 2,
            title: "Gold Chains & Chokers",
            subtitle: "Chains",
            image: haralu3,
            color: "#080b0f" // Dark blue-grey
        },
        {
            id: 3,
            title: "Heritage Necklaces",
            subtitle: "Heritage",
            image: haralu4,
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
        },
        {
            id: 6,
            title: "Classic Engagement Rings",
            subtitle: "Rings",
            image: rings2,
            color: "#0a0907"
        },
        {
            id: 7,
            title: "Antique Chandbali Drops",
            subtitle: "Earrings",
            image: earrings2,
            color: "#0b090a"
        },
        {
            id: 8,
            title: "Navaratna Heritage Haram",
            subtitle: "Navaratna",
            image: navaratnas1,
            color: "#090a08"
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


    // New Arrivals Data (dynamically fetched from Firebase)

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

    // Customization Services Stepper Data
    const customizationSteps = [
        {
            id: 1,
            title: "Share Your Vision",
            desc: "Tell us about your dream jewelry piece - style, occasion, and preferences. We love hearing your stories and inspirations.",
            highlight: "Your journey begins with a conversation. Whether you have a detailed sketch or just a vague idea, our designers will work with you to capture the essence of what you want to create.",
            icon: <Sparkles size={22} style={{ color: '#dfaa43' }} />,
            badge: "Expert Guidance Throughout"
        },
        {
            id: 2,
            title: "Design Consultation",
            desc: "Collaborate with our master artisans who will create 3D CAD renders or hand-drawn sketches to visualize your dream piece.",
            highlight: "See your ideas take shape with advanced digital previews. Adjust dimensions, gem configurations, and weight to perfection.",
            icon: <Compass size={22} style={{ color: '#dfaa43' }} />,
            badge: "Interactive 3D Preview Models"
        },
        {
            id: 3,
            title: "Crafting Process",
            desc: "Our highly skilled veteran goldsmiths hand-set every diamond and polish the metal with timeless heritage techniques.",
            highlight: "Every step is undertaken with high-precision craftsmanship. We select ethically sourced gems of optimal cut, color, and clarity.",
            icon: <Wrench size={22} style={{ color: '#dfaa43' }} />,
            badge: "BIS 916 Hallmarked Excellence"
        },
        {
            id: 4,
            title: "Final Delivery",
            desc: "Receive your bespoke jewelry masterpiece in our signature luxury gift packaging, complete with grading certificates.",
            highlight: "A timeless creation delivered securely to your doorstep with insured transport and a lifetime warranty certificate.",
            icon: <Award size={22} style={{ color: '#dfaa43' }} />,
            badge: "Secure Insured Free Delivery"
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


            {/* == Cinematic Hero Section Start == */}
            <div style={{ backgroundColor: '#dfaa43' }}>
                <section id="premium-hero">
                <div className="hero-video-wrapper">
                    <iframe 
                        src="https://www.youtube.com/embed/BSK1CqgJNaU?autoplay=1&mute=1&loop=1&playlist=BSK1CqgJNaU&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&disablekb=1&iv_load_policy=3&fs=0"
                        title="Hero Background Video"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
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
            </div>
            {/* == Premium Hero Section End == */}

            {/* == Live Rate Marquee Strip == */}
            <div className="live-rate-marquee-strip">
                <div className="marquee-content">
                    <div className="marquee-track">
                        {[...Array(8)].map((_, i) => (
                            <span key={i} className="marquee-item">
                                <span>Live Gold Rate: ₹{settings?.goldRate22k || '14550'}/gm <span style={{ color: '#0d0d0d', margin: '0 4px' }}>✦</span> - Silver: ₹{settings?.goldRate24k || '90'}/gm - Updated Live - </span>
                            </span>
                        ))}
                    </div>
                    <div className="marquee-track" aria-hidden="true">
                        {[...Array(8)].map((_, i) => (
                            <span key={`dup-${i}`} className="marquee-item">
                                <span>Live Gold Rate: ₹{settings?.goldRate22k || '14550'}/gm <span style={{ color: '#0d0d0d', margin: '0 4px' }}>✦</span> - Silver: ₹{settings?.goldRate24k || '90'}/gm - Updated Live - </span>
                            </span>
                        ))}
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
                                <h2>Our Jewelry Collections</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Timeless elegance meets modern craftsmanship. Explore our curated collections of handcrafted masterpieces.</p>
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
                                        style={{ 
                                            position: 'relative',
                                            backgroundColor: activeTab === tab ? 'transparent' : '#ffffff',
                                            borderColor: activeTab === tab ? '#dfaa43' : '#e2e8f0'
                                        }}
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
                    backgroundColor: '#ffffff',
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
                                <p className="subtitle-gray">Immerse yourself in our premium selections featuring artistic heritage craftsmanship.</p>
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

            {/* Redesigned 3: Our Best Sellers Section */}
            <section id="best-sellers-section" className="bestsellers-section">
                <div className="container" style={{ width: '80%', margin: '0 auto' }}>
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Our Best Sellers</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Curated masterpieces that have captured the hearts of our most discerning collectors.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row justify-content-center">
                        {isLoading ? (
                            [...Array(3)].map((_, index) => (
                                <div key={`skel-bs-${index}`} className="col-lg-4 col-md-6 mb-4">
                                    <SkeletonCard />
                                </div>
                            ))
                        ) : (
                            bestSellers.slice(0, 3).map((product) => (
                                <div key={product.id} className="col-lg-4 col-md-6 mb-4">
                                    <BestsellerProductCard product={product} />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Redesigned 5: Customization Services Stepper Section */}
            <section id="customization-services-section" className="customization-section">
                <div className="container" style={{ width: '80%', margin: '0 auto' }}>
                    {/* Section Title */}
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>Customization Services</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Create personalized jewelry that reflects your unique style and celebrates your special moments</p>
                            </div>
                        </div>
                    </div>

                    <div className="row align-items-center g-5">
                        {/* Left Side: Stepper Buttons */}
                        <div className="col-lg-5">
                            <h3 className="journey-left-title">The Journey to Your Masterpiece</h3>
                            <div className="step-buttons-list">
                                {customizationSteps.map((step, idx) => (
                                    <button
                                        key={step.id}
                                        onClick={() => setActiveStep(idx)}
                                        className={`step-btn-item ${activeStep === idx ? 'active' : ''}`}
                                    >
                                        <div className="step-num">
                                            {step.id}
                                        </div>
                                        <div className="step-text">{step.title}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right Side: Step Details Card */}
                        <div className="col-lg-7">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeStep}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                    className="journey-detail-card"
                                >
                                    <div className="journey-icon-wrap">
                                        {customizationSteps[activeStep].icon}
                                    </div>
                                    <h3 className="journey-step-title">{customizationSteps[activeStep].title}</h3>
                                    <p className="journey-step-desc">{customizationSteps[activeStep].desc}</p>
                                    <blockquote className="journey-step-quote">
                                        {customizationSteps[activeStep].highlight}
                                    </blockquote>
                                    
                                    <div className="journey-step-badge-row">
                                        <CheckCircle className="journey-badge-icon" size={14} />
                                        <span className="journey-badge-text">{customizationSteps[activeStep].badge}</span>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>

            {/* Redesigned 4: New Arrivals (5 Per Row Layout) */}
            <section id="new-arrivals-section" className="bg-cream-gradient">
                <div className="container-fluid" style={{ width: '90%', margin: '0 auto' }}>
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
                            <div className="new-arrivals-grid">
                                {isLoading ? (
                                    [...Array(10)].map((_, index) => (
                                        <div key={`skel-arr-${index}`} className="new-arrival-grid-item">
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
                                            className="new-arrival-grid-item"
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

            {/* Redesigned 9: Experience Our Store (3D Virtual Tour) */}
            <section id="virtual-tour-section" className="virtual-tour-section bg-cream-gradient p-0">
                <div className="container-fluid p-0">
                    <div className="row g-0">
                        <div className="col-lg-12 text-center my-5">
                            <div className="section-title-mockup">
                                <h2>Experience Our Store</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Immerse yourself in the luxury of Shree Satyanarayan Jewellers with our interactive 3D virtual tour.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row g-0 justify-content-center">
                        <div className="col-lg-12">
                            <div className="virtual-tour-iframe-wrapper">
                                <iframe 
                                    src="https://www.google.com/maps/embed?pb=!4v1783693396460!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJQzIyYTY5OEFF!2m2!1d21.33296538528859!2d83.61560490438532!3f56.14!4f-15.39!5f0.4000000000000002" 
                                    width="100%" 
                                    height="100%" 
                                    style={{ border: 0 }} 
                                    allowFullScreen="" 
                                    loading="lazy" 
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    title="Shree Satyanarayan Jewellers 3D Virtual Tour"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== CUSTOMER TESTIMONIALS SECTION ===== */}
            <section className="testimonials-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12 text-center mb-5">
                            <div className="section-title-mockup">
                                <h2>What Our Customers Say</h2>
                                <div className="diamond-divider">
                                    <span className="divider-line"></span>
                                    <Sparkles className="divider-icon" size={12} />
                                    <span className="divider-line"></span>
                                </div>
                                <p className="subtitle-gray">Thousands of families have trusted us with their most precious moments. Here's what they have to say.</p>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4">
                        {[
                            {
                                name: "Priya Mahapatra",
                                location: "Sambalpur, Odisha",
                                rating: 5,
                                avatar: "P",
                                color: "#dfaa43",
                                review: "I purchased my wedding necklace set from Shree Satyanarayan Jewellers and it was beyond beautiful. The craftsmanship is exceptional and the staff made the whole experience so special. Highly recommend for any occasion!",
                                occasion: "Wedding Collection",
                                date: "March 2025"
                            },
                            {
                                name: "Ramesh Sahu",
                                location: "Rourkela, Odisha",
                                rating: 5,
                                avatar: "R",
                                color: "#b8860b",
                                review: "Got my wife's anniversary gift — a gorgeous diamond bangle — from here. The quality is top-notch and the BIS hallmarking gives complete peace of mind. The virtual try-on feature is brilliant!",
                                occasion: "Anniversary Gift",
                                date: "January 2025"
                            },
                            {
                                name: "Sujata Devi",
                                location: "Bhubaneswar, Odisha",
                                rating: 5,
                                avatar: "S",
                                color: "#cd853f",
                                review: "The custom design consultation was a phenomenal experience. They understood exactly what I had in mind and delivered a necklace that looks like it came out of a royal treasury. Pure artistry!",
                                occasion: "Custom Design",
                                date: "February 2025"
                            },
                            {
                                name: "Anil Kumar Patel",
                                location: "Jharsuguda, Odisha",
                                rating: 5,
                                avatar: "A",
                                color: "#8B7355",
                                review: "Been a customer for over 10 years now. Every piece I've bought here has stood the test of time. This is our family's go-to jeweller — trusted, transparent, and absolutely premium.",
                                occasion: "Loyal Customer",
                                date: "December 2024"
                            },
                        ].map((t, i) => (
                            <div key={i} className="col-lg-6 col-xl-3">
                                <motion.div
                                    className="testimonial-card"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: i * 0.1 }}
                                    whileHover={{ y: -6 }}
                                >
                                    <div className="testimonial-quote-icon">"</div>
                                    <p className="testimonial-review-text">{t.review}</p>
                                    <div className="testimonial-stars">
                                        {Array.from({ length: t.rating }).map((_, si) => (
                                            <Star key={si} size={14} fill="#dfaa43" color="#dfaa43" />
                                        ))}
                                    </div>
                                    <div className="testimonial-divider" />
                                    <div className="testimonial-author-row">
                                        <div className="testimonial-avatar" style={{ background: t.color }}>
                                            {t.avatar}
                                        </div>
                                        <div className="testimonial-author-info">
                                            <span className="testimonial-name">{t.name}</span>
                                            <span className="testimonial-location">{t.location}</span>
                                        </div>
                                    </div>
                                    <div className="testimonial-badge-row">
                                        <span className="testimonial-occasion-badge">{t.occasion}</span>
                                        <span className="testimonial-date">{t.date}</span>
                                    </div>
                                </motion.div>
                            </div>
                        ))}
                    </div>

                    {/* Stats Row */}
                    <div className="row g-4 mt-4">
                        {[
                            { value: "15,000+", label: "Happy Families" },
                            { value: "25+", label: "Years of Trust" },
                            { value: "4.9★", label: "Average Rating" },
                            { value: "100%", label: "BIS Hallmarked" },
                        ].map((stat, i) => (
                            <div key={i} className="col-6 col-md-3">
                                <motion.div
                                    className="testimonial-stat-card"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.4, delay: i * 0.08 }}
                                >
                                    <span className="stat-value">{stat.value}</span>
                                    <span className="stat-label">{stat.label}</span>
                                </motion.div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            {/* ===== END TESTIMONIALS SECTION ===== */}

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
                                
                                <div className="info-item" style={{ cursor: 'pointer' }} onClick={() => window.open("https://maps.app.goo.gl/kLieX7FFsC7Z2rFT7", "_blank")}>
                                    <div className="info-icon">
                                        <MapPin size={18} />
                                    </div>
                                    <div className="info-text">
                                        <h4>Address</h4>
                                        <p>Shree Satyanarayan Jewellers</p>
                                        <p>Badabazar, Sambalpur, Odisha 768001</p>
                                        <small style={{ color: '#dfaa43', fontWeight: 600 }}>Click to Open Google Maps ↗</small>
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
                                <div className="map-iframe-wrap" style={{ cursor: 'pointer' }} onClick={() => window.open("https://maps.app.goo.gl/kLieX7FFsC7Z2rFT7", "_blank")}>
                                    <iframe 
                                        title="Showroom Location"
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.012543852885!2d83.6156049!3d21.3329654!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a213da05e46c509%3A0x72a0f8bfdf5aa43!2sShree%20Satyanarayan%20Jewellers!5e0!3m2!1sen!2sin!4v1783693396460!5m2!1sen!2sin" 
                                        width="100%" 
                                        height="220" 
                                        style={{ border: 0, pointerEvents: 'none' }} 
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
