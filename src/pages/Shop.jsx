import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './Home';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';

const Shop = () => {
    const [activeCategory, setActiveCategory] = useState("All");
    const [allProducts, setAllProducts] = useState([]);
    const [categories, setCategories] = useState(["All"]);
    const [isLoading, setIsLoading] = useState(true);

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
        : allProducts.filter(product => product.category === activeCategory);

    return (
        <>
        <div id="page-content-wrapper" className="p-9 page-padding-top">
            <div className="ruby-container">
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
