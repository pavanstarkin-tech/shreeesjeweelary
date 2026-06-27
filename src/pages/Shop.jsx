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

const Shop = () => {
    return (
        <>

{/* == Page Title Area Start == */}
<div id="page-title-area">
    <div className="container">
        <div className="row">
            <div className="col-12 text-center">
                <div className="page-title-content">
                    <h1>Shop</h1>
                    <ul className="breadcrumb">
                        <li><a href="index.html">Home</a></li>
                        <li><a href="index.html" className="active">Shop</a></li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</div>
{/* == Page Title Area End == */}

{/* == Page Content Wrapper Start == */}
<div id="page-content-wrapper" className="p-9">
    <div className="ruby-container">
        <div className="row">
            {/*  Sidebar Area Start  */}
            <div className="col-lg-3 mt-5 mt-lg-0">
                <div id="sidebar-area-wrap">
                    {/*  Single Sidebar Item Start  */}
                    <div className="single-sidebar-wrap">
                        <h2 className="sidebar-title">Shop By</h2>
                        <div className="sidebar-body">
                            <div className="shopping-option">
                                <h3>Shopping Options</h3>
                                <div className="shopping-option-item">
                                    <h4>Color</h4>
                                    <ul className="color-option-select d-flex">
                                        <li className="color-item black">
                                            <div className="color-hvr">
                                                <span className="color-fill"></span>
                                                <span className="color-name">Black</span>
                                            </div>
                                        </li>

                                        <li className="color-item green">
                                            <div className="color-hvr">
                                                <span className="color-fill"></span>
                                                <span className="color-name">green</span>
                                            </div>
                                        </li>

                                        <li className="color-item red">
                                            <div className="color-hvr">
                                                <span className="color-fill"></span>
                                                <span className="color-name">red</span>
                                            </div>
                                        </li>

                                        <li className="color-item yellow">
                                            <div className="color-hvr">
                                                <span className="color-fill"></span>
                                                <span className="color-name">yellow</span>
                                            </div>
                                        </li>

                                        <li className="color-item orange">
                                            <div className="color-hvr">
                                                <span className="color-fill"></span>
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
                                <option value="6">27</option>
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
