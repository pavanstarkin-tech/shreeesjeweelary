import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get, set } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';

export default function AdminPanel() {
  const { currentUser } = useAuth();
  
  // State for tabs
  const [activeTab, setActiveTab] = useState('products');

  // Categories state
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');

  // Products state (parsed array)
  const [products, setProducts] = useState([]);
  
  // New Product Form State
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    price: '',
    description: ''
  });
  const [showcaseImage, setShowcaseImage] = useState(null);
  const [tryonImage, setTryonImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');

  // Load Data
  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    const catRef = ref(db, 'categories');
    const snapshot = await get(catRef);
    if (snapshot.exists()) {
      setCategories(Object.values(snapshot.val()));
    } else {
      setCategories([]);
    }
  };

  const fetchProducts = async () => {
    const prodRef = ref(db, 'catalog/data');
    const snapshot = await get(prodRef);
    if (snapshot.exists()) {
      try {
        const jsonStr = snapshot.val();
        setProducts(JSON.parse(jsonStr));
      } catch (e) {
        console.error("Error parsing products JSON:", e);
        setProducts([]);
      }
    } else {
      setProducts([]);
    }
  };

  // Category Actions
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory) return;
    const updatedCategories = [...categories, newCategory];
    await set(ref(db, 'categories'), updatedCategories);
    setCategories(updatedCategories);
    setNewCategory('');
    setMessage('Category added successfully.');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDeleteCategory = async (catToDelete) => {
    const updatedCategories = categories.filter(c => c !== catToDelete);
    await set(ref(db, 'categories'), updatedCategories);
    setCategories(updatedCategories);
    setMessage('Category deleted.');
    setTimeout(() => setMessage(''), 3000);
  };

  // Cloudinary Upload helper
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ml_default');
    formData.append('cloud_name', 'dgfs0gggy');

    const res = await fetch('https://api.cloudinary.com/v1_1/dgfs0gggy/image/upload', {
      method: 'POST',
      body: formData,
    });
    
    if (!res.ok) {
      throw new Error('Failed to upload image');
    }
    const data = await res.json();
    return data.secure_url;
  };

  // Product Actions
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!showcaseImage || !tryonImage) {
      setMessage('Please select both Showcase and Try-On images.');
      return;
    }
    if (!productForm.category) {
      setMessage('Please select a category.');
      return;
    }

    setIsUploading(true);
    setMessage('Uploading images and saving product...');

    try {
      // 1. Upload Images
      const showcaseUrl = await uploadToCloudinary(showcaseImage);
      const tryonUrl = await uploadToCloudinary(tryonImage);

      // 2. Create Product Object
      const newProduct = {
        id: Date.now().toString(),
        name: productForm.name,
        category: productForm.category,
        price: parseFloat(productForm.price),
        description: productForm.description,
        images: {
          showcase: showcaseUrl,
          tryon: tryonUrl
        },
        createdAt: new Date().toISOString()
      };

      // 3. Append to Array
      const updatedProducts = [...products, newProduct];

      // 4. Stringify and save to single JSON string in Firebase
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
      
      setProducts(updatedProducts);
      setMessage('Product added successfully!');
      
      // Reset form
      setProductForm({ name: '', category: '', price: '', description: '' });
      setShowcaseImage(null);
      setTryonImage(null);
      e.target.reset();

    } catch (err) {
      console.error(err);
      setMessage('Error saving product: ' + err.message);
    } finally {
      setIsUploading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  return (
    <div className="container py-5" style={{ minHeight: '80vh' }}>
      <h1 className="mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Admin Dashboard</h1>
      
      {message && <div className="alert alert-info">{message}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
            style={activeTab === 'products' ? { color: 'var(--clr-gold-dark)', fontWeight: 'bold' } : {}}
          >
            Manage Products
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
            style={activeTab === 'categories' ? { color: 'var(--clr-gold-dark)', fontWeight: 'bold' } : {}}
          >
            Manage Categories
          </button>
        </li>
      </ul>

      {activeTab === 'categories' && (
        <div className="row">
          <div className="col-md-6">
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">Add Category</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddCategory} className="d-flex gap-2">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="New Category Name" 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn" style={{ background: 'var(--grad-gold)' }}>Add</button>
                </form>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-header bg-white">
                <h5 className="mb-0">Current Categories</h5>
              </div>
              <ul className="list-group list-group-flush">
                {categories.length === 0 ? <li className="list-group-item text-muted">No categories found.</li> : null}
                {categories.map((cat, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                    {cat}
                    <button 
                      className="btn btn-sm btn-outline-danger" 
                      onClick={() => handleDeleteCategory(cat)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="card shadow-sm">
              <div className="card-header bg-white">
                <h5 className="mb-0">Add New Product</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddProduct}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Product Name</label>
                      <input 
                        type="text" 
                        className="form-control"
                        value={productForm.name}
                        onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Category</label>
                      <select 
                        className="form-select"
                        value={productForm.category}
                        onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Price (₹)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        className="form-control"
                        value={productForm.price}
                        onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Description</label>
                      <textarea 
                        className="form-control"
                        rows="1"
                        value={productForm.description}
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                      ></textarea>
                    </div>
                  </div>

                  <div className="row mt-3">
                    <div className="col-md-6 mb-3">
                      <label className="form-label font-weight-bold">Product Showcase Image</label>
                      <p className="small text-muted mb-1">Standard image for the shop grid.</p>
                      <input 
                        type="file" 
                        className="form-control" 
                        accept="image/*"
                        onChange={(e) => setShowcaseImage(e.target.files[0])}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label font-weight-bold">Product Try-On Image</label>
                      <p className="small text-muted mb-1">Isolated image (no background) for virtual try-on.</p>
                      <input 
                        type="file" 
                        className="form-control" 
                        accept="image/*"
                        onChange={(e) => setTryonImage(e.target.files[0])}
                        required
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="btn mt-3 px-5" 
                    style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)' }}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Saving...' : 'Add Product'}
                  </button>
                </form>
              </div>
            </div>
          </div>
          
          <div className="col-md-12">
            <h5 className="mb-3">Products Catalog ({products.length})</h5>
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Showcase</th>
                    <th>Try-On</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr><td colSpan="5" className="text-center">No products found.</td></tr>
                  ) : null}
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td><img src={p.images.showcase} alt="showcase" width="50" style={{ borderRadius: '8px' }}/></td>
                      <td><img src={p.images.tryon} alt="tryon" width="50" style={{ borderRadius: '8px' }}/></td>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
