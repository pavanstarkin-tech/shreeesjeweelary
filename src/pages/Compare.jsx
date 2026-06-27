import React from 'react';
import { Link } from 'react-router-dom';

const Compare = () => {
    return (
        <>

{/* == Page Title Area Start == */}
<div id="page-title-area">
    <div className="container">
        <div className="row">
            <div className="col-12 text-center">
                <div className="page-title-content">
                    <h1>Compare</h1>
                    <ul className="breadcrumb">
                        <li><a href="index.html">Home</a></li>
                        <li><a href="shop-left-full-wide.html">Shop</a></li>
                        <li><a href="compare.html" className="active">Compare</a></li>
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
            <div className="col-lg-12">
                {/*  Compare Page Content Start  */}
                <div className="compare-page-content-wrap">
                    <div className="compare-table table-responsive">
                        <table className="table table-bordered mb-0">
                            <tbody>
                            <tr>
                                <td className="first-column">Product</td>
                                <td className="product-image-title">
                                    <a href="single-product.html" className="image"><img className="img-fluid"
                                                                                     src="assets/img/product-1.jpg"
                                                                                     alt="Compare Product" /></a>
                                    <a href="#" className="category">Daimond</a>
                                    <a href="#" className="title">Zeon Zen 4 Pro</a>
                                </td>
                                <td className="product-image-title">
                                    <a href="single-product.html" className="image"><img className="img-fluid"
                                                                                     src="assets/img/product-2.jpg"
                                                                                     alt="Compare Product" /></a>
                                    <a href="#" className="category">Gold</a>
                                    <a href="#" className="title">Aquet Doren D 420</a>
                                </td>
                                <td className="product-image-title">
                                    <a href="single-product.html" className="image"><img className="img-fluid"
                                                                                     src="assets/img/product-3.jpg"
                                                                                     alt="Compare Product" /></a>
                                    <a href="#" className="category">Ring</a>
                                    <a href="#" className="title">Game Station X 22</a>
                                </td>
                            </tr>
                            <tr>
                                <td className="first-column">Description</td>
                                <td className="pro-desc">
                                    <p>Samsome Note Book Pro 5 is an the best Laptop on this budgeted. You can satisfied
                                        after usign this laptop. It’s performance is awesome.</p>
                                </td>
                                <td className="pro-desc">
                                    <p>Samsome Note Book Pro 5 is an the best Laptop on this budgeted. You can satisfied
                                        after usign this laptop. It’s performance is awesome.</p>
                                </td>
                                <td className="pro-desc">
                                    <p>Samsome Note Book Pro 5 is an the best Laptop on this budgeted. You can satisfied
                                        after usign this laptop. It’s performance is awesome.</p>
                                </td>
                            </tr>
                            <tr>
                                <td className="first-column">Price</td>
                                <td className="pro-price">$295</td>
                                <td className="pro-price">$275</td>
                                <td className="pro-price">$395</td>
                            </tr>
                            <tr>
                                <td className="first-column">Color</td>
                                <td className="pro-color">Black</td>
                                <td className="pro-color">Red</td>
                                <td className="pro-color">Blue</td>
                            </tr>
                            <tr>
                                <td className="first-column">Stock</td>
                                <td className="pro-stock">In Stock</td>
                                <td className="pro-stock">Stock Out</td>
                                <td className="pro-stock">In Stock</td>
                            </tr>
                            <tr>
                                <td className="first-column">Add to cart</td>
                                <td><a href="single-product.html" className="btn-add-to-cart">Add to Cart</a></td>
                                <td><a href="single-product.html" className="btn-add-to-cart">Add to Cart</a></td>
                                <td><a href="single-product.html" className="btn-add-to-cart">Add to Cart</a></td>
                            </tr>
                            <tr>
                                <td className="first-column">Delete</td>
                                <td className="pro-remove">
                                    <button><i className="fa fa-trash-o"></i></button>
                                </td>
                                <td className="pro-remove">
                                    <button><i className="fa fa-trash-o"></i></button>
                                </td>
                                <td className="pro-remove">
                                    <button><i className="fa fa-trash-o"></i></button>
                                </td>
                            </tr>
                            <tr>
                                <td className="first-column">Rating</td>
                                <td className="pro-ratting">
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star-o"></i>
                                </td>
                                <td className="pro-ratting">
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                </td>
                                <td className="pro-ratting">
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star"></i>
                                    <i className="fa fa-star-o"></i>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                {/*  Compare Page Content End  */}
            </div>
        </div>
    </div>
</div>
{/* == Page Content Wrapper End == */}


        </>
    );
};

export default Compare;
