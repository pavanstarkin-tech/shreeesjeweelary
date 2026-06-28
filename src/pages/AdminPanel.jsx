import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get, set } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { Plus, X, Image as ImageIcon } from 'lucide-react';

export default function AdminPanel() {
  const { currentUser } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Floating Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    tryOnType: '', // New Field for Virtual Try-On Mapping
    isNewArrival: false
  });
  const [showcaseImage, setShowcaseImage] = useState(null);
  const [tryonImage, setTryonImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');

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
      const defaultCategories = [
        "Necklaces & Haraalu", 
        "Gold Bangles", 
        "Earrings", 
        "Rings", 
        "Navarathnas", 
        "Modal Jewelry"
      ];
      await set(catRef, defaultCategories);
      setCategories(defaultCategories);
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

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!showcaseImage || !tryonImage) {
      setMessage('Please select both Showcase and Try-On images.');
      return;
    }
    if (!productForm.category || !productForm.tryOnType) {
      setMessage('Please select a category and try-on mapping type.');
      return;
    }

    setIsUploading(true);
    setMessage('Uploading images and saving product...');

    try {
      const showcaseUrl = await uploadToCloudinary(showcaseImage);
      const tryonUrl = await uploadToCloudinary(tryonImage);

      const newProduct = {
        id: Date.now().toString(),
        name: productForm.name,
        category: productForm.category,
        price: parseFloat(productForm.price),
        description: productForm.description,
        tryOnType: productForm.tryOnType, // e.g. necklace, ring
        isNewArrival: productForm.isNewArrival,
        images: {
          showcase: showcaseUrl,
          tryon: tryonUrl
        },
        createdAt: new Date().toISOString()
      };

      const updatedProducts = [...products, newProduct];
      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
      
      setProducts(updatedProducts);
      setMessage('Product added successfully!');
      
      // Reset & Close
      setProductForm({ name: '', category: '', price: '', description: '', tryOnType: '', isNewArrival: false });
      setShowcaseImage(null);
      setTryonImage(null);
      setIsModalOpen(false);

    } catch (err) {
      console.error(err);
      setMessage('Error saving product: ' + err.message);
    } finally {
      setIsUploading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      {message && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, background: 'var(--clr-gold-theme)', color: '#000', padding: '15px 25px', borderRadius: '8px', boxShadow: 'var(--shadow-luxury)', fontWeight: 'bold' }}>
          {message}
        </div>
      )}

      {/* Products View */}
      <h4 className="mb-4">Product Catalog ({products.length})</h4>
      
      <div className="row g-4">
        {products.length === 0 && (
          <div className="col-12 text-center py-5 text-muted">
            No products found. Click the + button to add one.
          </div>
        )}
        
        {products.map((p) => (
          <div key={p.id} className="col-md-4 col-lg-3">
            <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden" style={{ transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform='none'}>
              <div style={{ position: 'relative', paddingTop: '100%', backgroundColor: '#f8f9fa' }}>
                <img src={p.images.showcase} alt={p.name} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                <span className="badge bg-dark position-absolute" style={{ top: '10px', right: '10px', borderRadius: '12px', padding: '6px 12px' }}>
                  ₹{p.price}
                </span>
              </div>
              <div className="card-body p-4">
                <h5 className="card-title text-truncate mb-1">{p.name}</h5>
                <p className="card-text text-muted small mb-2">{p.category}</p>
                <div className="d-flex align-items-center gap-2 mt-3 pt-3 border-top">
                  <span className="badge" style={{ background: 'rgba(204, 164, 80, 0.2)', color: 'var(--clr-gold-dark)', borderRadius: '6px' }}>
                    Maps to: {p.tryOnType}
                  </span>
                  {p.isNewArrival && (
                    <span className="badge" style={{ background: 'rgba(0, 0, 0, 0.8)', color: 'var(--clr-gold-theme)', borderRadius: '6px' }}>
                      New Arrival
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => setIsModalOpen(true)}
        style={{
          position: 'fixed',
          bottom: '40px',
          right: '40px',
          width: '65px',
          height: '65px',
          borderRadius: '50%',
          background: 'var(--grad-gold)',
          color: 'var(--clr-black)',
          border: 'none',
          boxShadow: '0 10px 30px rgba(204, 164, 80, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 100,
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1) rotate(90deg)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
      >
        <Plus size={32} />
      </button>

      {/* Floating Dialog (Modal) */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(5px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--clr-white)',
            width: '100%',
            maxWidth: '700px',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative'
          }}>
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <h4 className="m-0 font-weight-bold" style={{ fontFamily: 'var(--font-heading)' }}>Add New Product</h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 p-md-5">
              <form onSubmit={handleAddProduct}>
                <div className="row g-4">
                  
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Product Name</label>
                    <input 
                      type="text" 
                      className="form-control p-3 border rounded-3 shadow-sm"
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Category</label>
                    <select 
                      className="form-select p-3 border rounded-3 shadow-sm"
                      value={productForm.category}
                      onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Try-On Mapping Type</label>
                    <select 
                      className="form-select p-3 border rounded-3 shadow-sm"
                      value={productForm.tryOnType}
                      onChange={(e) => setProductForm({...productForm, tryOnType: e.target.value})}
                      required
                    >
                      <option value="">Select Body Mapping</option>
                      <option value="bangles">Bangles</option>
                      <option value="rings">Rings</option>
                      <option value="necklaces">Necklaces</option>
                      <option value="earrings">Earrings</option>
                      <option value="maang_tikka">Maang Tikka</option>
                    </select>
                    <small className="text-muted mt-1 d-block">Required to map the jewelry to the correct body part during virtual try-on.</small>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold">Price (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      className="form-control p-3 border rounded-3 shadow-sm"
                      value={productForm.price}
                      onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-bold">Description</label>
                    <textarea 
                      className="form-control p-3 border rounded-3 shadow-sm"
                      rows="2"
                      value={productForm.description}
                      onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                    ></textarea>
                  </div>

                  <div className="col-12 mt-3 mb-4">
                    <div className="form-check form-switch p-0 d-flex align-items-center gap-3 bg-light p-3 rounded-3 border shadow-sm" style={{ cursor: 'pointer' }} onClick={() => setProductForm({...productForm, isNewArrival: !productForm.isNewArrival})}>
                      <input 
                        className="form-check-input m-0" 
                        type="checkbox" 
                        role="switch"
                        style={{ cursor: 'pointer', transform: 'scale(1.5)', marginLeft: '5px' }}
                        checked={productForm.isNewArrival}
                        onChange={(e) => {
                          e.stopPropagation();
                          setProductForm({...productForm, isNewArrival: e.target.checked});
                        }}
                      />
                      <label className="form-check-label fw-bold m-0 text-dark ms-2" style={{ cursor: 'pointer' }}>Mark as "New Arrival"</label>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-4 bg-light rounded-4 border text-center h-100">
                      <ImageIcon size={32} className="text-muted mb-2" />
                      <h6 className="fw-bold">Showcase Image</h6>
                      <p className="small text-muted mb-3">For shop grid layout.</p>
                      <input 
                        type="file" 
                        className="form-control form-control-sm" 
                        accept="image/*"
                        onChange={(e) => setShowcaseImage(e.target.files[0])}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-4 bg-light rounded-4 border text-center h-100">
                      <ImageIcon size={32} className="text-muted mb-2" />
                      <h6 className="fw-bold">Try-On Transparent PNG</h6>
                      <p className="small text-muted mb-3">Background-free for overlay.</p>
                      <input 
                        type="file" 
                        className="form-control form-control-sm" 
                        accept="image/*"
                        onChange={(e) => setTryonImage(e.target.files[0])}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-top text-end">
                  <button 
                    type="button" 
                    className="btn btn-light px-4 py-2 me-2 rounded-pill fw-bold"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isUploading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn px-5 py-2 rounded-pill fw-bold" 
                    style={{ background: 'var(--grad-gold)', color: 'var(--clr-black)' }}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading & Saving...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
