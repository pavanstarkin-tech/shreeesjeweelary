import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './Home';
import PageSEO from '../components/PageSEO';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';

const Shop = ({
    initialCategory = "All",
    pageTitle = "Jewellery Collections | Shree Satyanarayan Jewellers, Bargarh",
    pageDescription = "Browse 22K gold rings, necklaces, bangles, earrings, bridal sets, and silver jewellery at Shree Satyanarayan Jewellers, Bargarh, Odisha.",
    heading = "Jewellery Collections",
    subheading = "Explore handcrafted 22K gold, bridal, traditional, and silver ornaments from our Bargarh showroom."
}) => {
    const [activeCategory, setActiveCategory] = useState(initialCategory);
    const [allProducts, setAllProducts] = useState([]);
    const [categories, setCategories] = useState(["All"]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setActiveCategory(initialCategory);
    }, [initialCategory]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const snapshot = await get(ref(db, 'catalog/data'));
                let products = [];
                if (snapshot.exists()) {
                    try { products = JSON.parse(snapshot.val()); } catch(e) {}
                }
                
                if (!products || products.length === 0) {
                    products = DEFAULT_PRODUCTS;
                }

                setAllProducts(products);
                
                const uniqueCats = new Set(["All"]);
                products.forEach(p => uniqueCats.add(p.category));
                setCategories(Array.from(uniqueCats));
            } catch (error) {
                console.warn("Error fetching shop products, using defaults:", error);
                setAllProducts(DEFAULT_PRODUCTS);
                const uniqueCats = new Set(["All"]);
                DEFAULT_PRODUCTS.forEach(p => uniqueCats.add(p.category));
                setCategories(Array.from(uniqueCats));
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const filteredProducts = activeCategory === "All"
        ? allProducts
        : allProducts.filter(product => {
            if (activeCategory === "Traditional") {
                return (product.name + ' ' + (product.description || '')).toLowerCase().match(/temple|kundan|polki|traditional|bridal|haram/);
            }
            if (activeCategory === "Silver" || activeCategory === "925 Sterling Silver") {
                return (product.category || '').toLowerCase().includes('silver') || (product.name || '').toLowerCase().includes('silver');
            }
            if (activeCategory === "Gold") {
                return !(product.category || '').toLowerCase().includes('silver');
            }
            return product.category === activeCategory;
        });

    return (
        <>
        <PageSEO title={pageTitle} description={pageDescription} />
        <div id="page-content-wrapper" className="p-9 page-padding-top">
            <div className="ruby-container">
                <div className="mb-4 pb-3 border-bottom">
                    <h1 className="fw-bold m-0" style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#161412' }}>
                        {heading}
                    </h1>
                    <p className="text-muted small m-0 mt-1">{subheading}</p>
                </div>
                <div className="row">
                    {/*  Sidebar Area Start  */}
                    <div className="col-lg-2 mt-5 mt-lg-0">
                        <div id="sidebar-area-wrap">
                            <div className="single-sidebar-wrap">
                                <h2 className="sidebar-title">Shop By</h2>
                                <div className="sidebar-body">
                                    <div className="shopping-option">
                                        <div className="shopping-option-item">
                                            <h4>CATEGORIES</h4>
                                            <ul className="sidebar-list">
                                                {categories.map(cat => (
                                                    <li key={cat}>
                                                        <a 
                                                            href="#" 
                                                            onClick={(e) => { e.preventDefault(); setActiveCategory(cat); }}
                                                            className={`luxury-category-link ${activeCategory === cat ? 'active' : ''}`}
                                                        >
                                                            {cat}
                                                            {activeCategory === cat && <i className="fa fa-angle-right"></i>}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/*  Sidebar Area End  */}

                    {/*  Shop Page Content Start  */}
                    <div className="col-lg-10 order-first order-lg-last">
                        <div className="shop-page-content-wrap">
                            <div className="shop-page-products-wrap">
                                <div className="products-wrapper">
                                    <div className="row">
                                        {isLoading ? (
                                            <div className="col-12 text-center py-5">
                                                <div className="spinner-border text-warning" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                                <p className="mt-3 text-muted">Loading our collection...</p>
                                            </div>
                                        ) : filteredProducts.length === 0 ? (
                                            <div className="col-12 text-center py-5">
                                                <p className="text-muted">No products found in this category.</p>
                                            </div>
                                        ) : (
                                            filteredProducts.map((product) => (
                                                <div key={product.id} className="col-6 col-sm-6 col-md-4 col-lg-3 mb-4">
                                                    <ProductCard product={product} category={product.category} />
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/*  Shop Page Content End  */}
                </div>
            </div>
        </div>
        </>
    );
};

export default Shop;
