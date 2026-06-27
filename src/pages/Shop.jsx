import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './Home';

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

const allProducts = [
    { id: 101, name: "Royal Heritage Necklace", rating: "4.9", price: "₹1,25,000", image: haralu1, category: "Necklaces" },
    { id: 102, name: "Traditional Gold Set", rating: "4.9", price: "₹98,000", image: haralu2, category: "Necklaces" },
    { id: 103, name: "Bridal Collection", rating: "4.9", price: "₹2,15,000", image: haralu3, category: "Necklaces" },
    { id: 104, name: "Classic Design", rating: "4.9", price: "₹85,000", image: haralu4, category: "Necklaces" },
    { id: 201, name: "Traditional Kada Bangle", rating: "4.8", price: "₹82,000", image: bangles1, category: "Bangles" },
    { id: 202, name: "Sleek Filigree Bangle", rating: "4.9", price: "₹68,000", image: bangles2, category: "Bangles" },
    { id: 203, name: "Heavy Antique Bangle", rating: "4.7", price: "₹1,15,000", image: bangles3, category: "Bangles" },
    { id: 204, name: "Divine Temple Bangle", rating: "4.9", price: "₹95,000", image: bangles4, category: "Bangles" },
    { id: 301, name: "Floral Jhumka Earrings", rating: "4.9", price: "₹45,000", image: earrings1, category: "Earrings" },
    { id: 302, name: "Royal Chandbali Drops", rating: "4.8", price: "₹62,000", image: earrings2, category: "Earrings" },
    { id: 303, name: "Traditional Gold Studs", rating: "4.9", price: "₹38,000", image: earrings3, category: "Earrings" },
    { id: 304, name: "Elegant Dangler Earrings", rating: "4.7", price: "₹52,000", image: earrings4, category: "Earrings" },
    { id: 305, name: "Antique Emerald Jhumkas", rating: "4.9", price: "₹85,000", image: earrings5, category: "Earrings" },
    { id: 306, name: "Classic Pearl Studs", rating: "4.8", price: "₹48,000", image: earrings6, category: "Earrings" },
    { id: 401, name: "Luxury Diamond Ring", rating: "4.9", price: "₹55,000", image: rings1, category: "Rings" },
    { id: 402, name: "Royal Bridal Ring Set", rating: "4.9", price: "₹1,10,000", image: rings2, category: "Rings" },
    { id: 403, name: "Solitaire Gold Ring", rating: "4.8", price: "₹85,000", image: rings3, category: "Rings" },
    { id: 404, name: "Vintage Band Ring", rating: "4.7", price: "₹45,000", image: rings4, category: "Rings" },
    { id: 501, name: "Navarathna Choker Set", rating: "4.9", price: "₹1,95,000", image: navaratnas1, category: "Navarathnas" },
    { id: 502, name: "Gemstone Haraalu", rating: "4.8", price: "₹2,10,000", image: navaratnas2, category: "Navarathnas" },
    { id: 503, name: "Royal Navarathna Pendant", rating: "4.9", price: "₹1,25,000", image: navaratnas3, category: "Navarathnas" },
    { id: 504, name: "Classic Nine-Gem Chain", rating: "4.8", price: "₹1,65,000", image: navaratnas4, category: "Navarathnas" },
    { id: 601, name: "Designer Choker Piece", rating: "4.9", price: "₹1,55,000", image: model1, category: "Modal Jewelry" },
    { id: 602, name: "Intricate Bridal Haraalu", rating: "4.9", price: "₹2,25,000", image: model2, category: "Modal Jewelry" },
    { id: 603, name: "Contemporary Gold Mesh", rating: "4.8", price: "₹1,85,000", image: model3, category: "Modal Jewelry" },
    { id: 604, name: "Fusion Kundan Set", rating: "4.9", price: "₹2,45,000", image: model4, category: "Modal Jewelry" }
];

const categories = ["All", "Necklaces", "Bangles", "Earrings", "Rings", "Navarathnas", "Modal Jewelry"];

const Shop = () => {
    const [activeCategory, setActiveCategory] = useState("All");

    const filteredProducts = activeCategory === "All" 
        ? allProducts 
        : allProducts.filter(product => product.category === activeCategory);

    return (
        <>

        {/* == Page Content Wrapper Start == */}
        <div id="page-content-wrapper" className="p-9" style={{ paddingTop: '190px' }}>
            <div className="ruby-container">
                <div className="row">
                    {/*  Sidebar Area Start  */}
                    <div className="col-lg-3 mt-5 mt-lg-0">
                        <div id="sidebar-area-wrap">
                            <div className="single-sidebar-wrap">
                                <h2 className="sidebar-title">Shop By</h2>
                                <div className="sidebar-body">
                                    <div className="shopping-option">
                                        <h3>Shopping Options</h3>
                                        <div className="shopping-option-item">
                                            <h4>CATEGORIES</h4>
                                            <ul className="sidebar-list">
                                                {categories.map(cat => (
                                                    <li key={cat}>
                                                        <a 
                                                            href="#" 
                                                            onClick={(e) => { e.preventDefault(); setActiveCategory(cat); }}
                                                            style={{ 
                                                                color: activeCategory === cat ? 'var(--clr-gold-theme)' : 'inherit',
                                                                fontWeight: activeCategory === cat ? '700' : '400'
                                                            }}
                                                        >
                                                            {cat === 'Necklaces' ? 'Necklaces & Haraalu' : cat === 'Bangles' ? 'Gold Bangles' : cat}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="single-sidebar-wrap">
                                <h2 className="sidebar-title">My Wish List</h2>
                                <div className="sidebar-body">
                                    <div className="small-product-list">
                                        <div className="single-product-item">
                                            <figure className="product-thumb">
                                                <a href="#"><img className="mr-2 img-fluid" src={model4}
                                                                alt="Products" style={{width: '60px', borderRadius: '10px'}}/></a>
                                            </figure>
                                            <div className="product-details">
                                                <h2><a href="#">Fusion Kundan Set</a></h2>
                                                <span className="price">₹2,45,000</span>
                                                <a href="#" className="btn-add-to-cart">Add to Wishlist</a>
                                            </div>
                                        </div>
                                        <div className="single-product-item">
                                            <figure className="product-thumb">
                                                <a href="#"><img className="mr-2 img-fluid" src={navaratnas3}
                                                                alt="Products" style={{width: '60px', borderRadius: '10px'}}/></a>
                                            </figure>
                                            <div className="product-details">
                                                <h2 style={{ fontSize: '13px' }}><a href="#">Royal Navarathna Pendant</a></h2>
                                                <span className="price">₹1,25,000</span>
                                                <a href="#" className="btn-add-to-cart">Add to Wishlist</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/*  Sidebar Area End  */}

                    {/*  Shop Page Content Start  */}
                    <div className="col-lg-9 order-first order-lg-last">
                        <div className="shop-page-content-wrap">
                            <div className="products-settings-option d-block d-md-flex">
                                <div className="product-cong-left d-flex align-items-center">
                                    <ul className="product-view d-flex align-items-center">
                                        <li className="current column-gird"><i className="fa fa-bars fa-rotate-90"></i></li>
                                        <li className="box-gird"><i className="fa fa-th"></i></li>
                                        <li className="list"><i className="fa fa-list-ul"></i></li>
                                    </ul>
                                    <span className="show-items">Items 1 - {filteredProducts.length} of {filteredProducts.length}</span>
                                </div>
                                <div className="product-sort_by d-flex align-items-center mt-3 mt-md-0">
                                    <label htmlFor="sort">Sort By:</label>
                                    <select name="sort" id="sort">
                                        <option value="Position">Relevance</option>
                                        <option value="Name Ascen">Name, A to Z</option>
                                        <option value="Name Decen">Name, Z to A</option>
                                        <option value="Price Ascen">Price low to heigh</option>
                                        <option value="Price Decen">Price heigh to low</option>
                                    </select>
                                </div>
                            </div>

                            <div className="shop-page-products-wrap">
                                <div className="products-wrapper">
                                    <div className="row">
                                        {filteredProducts.map((product) => (
                                            <div key={product.id} className="col-lg-3 col-md-4 col-sm-6 mb-4">
                                                <ProductCard product={product} category={product.category} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="products-settings-option d-block d-md-flex">
                                <nav className="page-pagination">
                                    <ul className="pagination">
                                        <li><a href="#" aria-label="Previous">&laquo;</a></li>
                                        <li><a className="current" href="#">1</a></li>
                                        <li><a href="#">2</a></li>
                                        <li><a href="#">3</a></li>
                                        <li><a href="#" aria-label="Next">&raquo;</a></li>
                                    </ul>
                                </nav>
                                <div className="product-per-page d-flex align-items-center mt-3 mt-md-0">
                                    <label htmlFor="show-per-page">Show Per Page</label>
                                    <select name="sort" id="show-per-page">
                                        <option value="9">9</option>
                                        <option value="15">15</option>
                                        <option value="21">21</option>
                                        <option value="27">27</option>
                                    </select>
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
