import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get, set } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';
import { Plus, X, Image as ImageIcon, Edit2, Trash2 } from 'lucide-react';

export default function AdminPanel() {
  const { currentUser } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Floating Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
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

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProductId && (!showcaseImage || !tryonImage)) {
      setMessage('Please select both Showcase and Try-On images.');
      return;
    }
    if (!productForm.category || !productForm.tryOnType) {
      setMessage('Please select a category and try-on mapping type.');
      return;
    }

    setIsUploading(true);
    setMessage(editingProductId ? 'Updating product...' : 'Uploading images and saving product...');

    try {
      let showcaseUrl = null;
      let tryonUrl = null;
      
      if (showcaseImage) showcaseUrl = await uploadToCloudinary(showcaseImage);
      if (tryonImage) tryonUrl = await uploadToCloudinary(tryonImage);

      let updatedProducts;

      if (editingProductId) {
        updatedProducts = products.map(p => {
          if (p.id === editingProductId) {
            return {
              ...p,
              name: productForm.name,
              category: productForm.category,
              price: parseFloat(productForm.price),
              description: productForm.description,
              tryOnType: productForm.tryOnType,
              isNewArrival: productForm.isNewArrival,
              images: {
                showcase: showcaseUrl || p.images.showcase,
                tryon: tryonUrl || p.images.tryon
              }
            };
          }
          return p;
        });
      } else {
        const newProduct = {
          id: Date.now().toString(),
          name: productForm.name,
          category: productForm.category,
          price: parseFloat(productForm.price),
          description: productForm.description,
          tryOnType: productForm.tryOnType,
          isNewArrival: productForm.isNewArrival,
          images: {
            showcase: showcaseUrl,
            tryon: tryonUrl
          },
          createdAt: new Date().toISOString()
        };
        updatedProducts = [...products, newProduct];
      }

      await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
      
      setProducts(updatedProducts);
      setMessage(editingProductId ? 'Product updated successfully!' : 'Product added successfully!');
      
      closeModal();
    } catch (err) {
      console.error(err);
      setMessage('Error saving product: ' + err.message);
    } finally {
      setIsUploading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleEditClick = (product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      tryOnType: product.tryOnType,
      isNewArrival: product.isNewArrival || false
    });
    setShowcaseImage(null);
    setTryonImage(null);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const updatedProducts = products.filter(p => p.id !== id);
        await set(ref(db, 'catalog/data'), JSON.stringify(updatedProducts));
        setProducts(updatedProducts);
        setMessage('Product deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } catch (err) {
        console.error(err);
        setMessage('Error deleting product: ' + err.message);
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProductId(null);
    setProductForm({ name: '', category: '', price: '', description: '', tryOnType: '', isNewArrival: false });
    setShowcaseImage(null);
    setTryonImage(null);
  };

  const openAddModal = () => {
    closeModal();
    setIsModalOpen(true);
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
                <span className="badge bg-dark position-absolute" style={{ top: '10px', left: '10px', borderRadius: '12px', padding: '6px 12px' }}>
                  ₹{p.price}
                </span>
                <div className="position-absolute d-flex gap-2" style={{ top: '10px', right: '10px' }}>
                  <button onClick={() => handleEditClick(p)} className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', padding: 0 }} title="Edit"><Edit2 size={16} /></button>
                  <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-sm btn-danger rounded-circle shadow-sm d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px', padding: 0 }} title="Delete"><Trash2 size={16} /></button>
                </div>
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
        onClick={openAddModal}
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
              <h4 className="m-0 font-weight-bold" style={{ fontFamily: 'var(--font-heading)' }}>{editingProductId ? 'Edit Product' : 'Add New Product'}</h4>
              <button 
                onClick={closeModal}
                className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 p-md-5">
              <form onSubmit={handleSaveProduct}>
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
                    <div className="form-check p-0 d-flex align-items-center bg-light p-3 rounded-3 border shadow-sm" style={{ cursor: 'pointer' }} onClick={() => setProductForm({...productForm, isNewArrival: !productForm.isNewArrival})}>
                      <input 
                        className="form-check-input m-0" 
                        type="checkbox" 
                        style={{ cursor: 'pointer', transform: 'scale(1.5)', marginLeft: '10px', marginRight: '15px' }}
                        checked={productForm.isNewArrival}
                        onChange={(e) => {
                          e.stopPropagation();
                          setProductForm({...productForm, isNewArrival: e.target.checked});
                        }}
                      />
                      <label className="form-check-label fw-bold m-0 text-dark" style={{ cursor: 'pointer' }}>Mark as "New Arrival"</label>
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
                        required={!editingProductId}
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
                        required={!editingProductId}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-top text-end">
                  <button 
                    type="button" 
                    className="btn btn-light px-4 py-2 me-2 rounded-pill fw-bold"
                    onClick={closeModal}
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
