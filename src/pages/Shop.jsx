import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './Home';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';

const Shop = () => {
    const [allProducts, setAllProducts] = useState([]);
    const [categories, setCategories] = useState(["All"]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Categories
                const catRef = ref(db, 'categories');
                const catSnap = await get(catRef);
                let fetchedCats = ["All"];
                if (catSnap.exists()) {
                    fetchedCats = ["All", ...Object.values(catSnap.val())];
                } else {
                     fetchedCats = ["All", "Necklaces & Haraalu", "Gold Bangles", "Earrings", "Rings", "Navarathnas", "Modal Jewelry"];
                }
                setCategories(fetchedCats);

                // Fetch Products
                const prodRef = ref(db, 'catalog/data');
                const prodSnap = await get(prodRef);
                if (prodSnap.exists()) {
                    const parsed = JSON.parse(prodSnap.val());
                    const mappedProducts = parsed.map(p => ({
                        ...p,
                        image: p.images?.showcase || '',
                        rating: p.rating || "4.9" // fallback rating
                    }));
                    setAllProducts(mappedProducts);
                }
            } catch (error) {
                console.error("Error fetching shop data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredProducts = activeCategory === "All" 
        ? allProducts 
        : allProducts.filter(product => product.category === activeCategory);

    return (
        <>
        {/* == Page Content Wrapper Start == */}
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
                                    {isLoading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-warning" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            <p className="mt-3">Loading Collection...</p>
                                        </div>
                                    ) : filteredProducts.length === 0 ? (
                                        <div className="text-center py-5 text-muted">
                                            <h4>No products found in this category.</h4>
                                        </div>
                                    ) : (
                                        <div className="row">
                                            {filteredProducts.map((product) => (
                                                <div key={product.id} className="col-6 col-sm-6 col-md-4 col-lg-3 mb-4">
                                                    <ProductCard product={product} category={product.category} />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    {/*  Shop Page Content End  */}
                </div>
            </div>
        </div>
        {/* == Page Content Wrapper End == */}
        </>
    );
};

export default Shop;
