import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const CreateProduct = ({ user, logout }) => {
  const [formData, setFormData] = useState({ name:'', description:'', category:'', subcategory:'', price:'', targetMarket:'', launchDate:'', features:[] });
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'company') { navigate('/'); return; }
    fetch(`${API_URL}/api/categories`).then(r=>r.json()).then(d => setCategories(Array.isArray(d)?d:[])).catch(console.error);
  }, [user, navigate]);

  const handleChange = e => {
    setFormData({...formData, [e.target.name]: e.target.value});
    if (e.target.name === 'category') {
      setFormData(prev => ({...prev, subcategory:'', [e.target.name]: e.target.value}));
      fetch(`${API_URL}/api/subcategories/category/${e.target.value}`).then(r=>r.json()).then(d => setSubcategories(Array.isArray(d)?d:[])).catch(console.error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const r = await fetch(`${API_URL}/api/products`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},
        body: JSON.stringify({...formData, price:parseFloat(formData.price), features:formData.features.filter(f=>f.trim())})
      });
      if (r.ok) navigate('/dashboard'); else { const d = await r.json(); setError(d.message); }
    } catch { setError('Failed to create product.'); } finally { setLoading(false); }
  };

  if (!user || user.role !== 'company') return <div>Access denied.</div>;

  return (
    <div className="create-product-container">
      <Navbar user={user} logout={logout} />
      <div className="create-product-content" style={{paddingTop:32}}>
        <div className="create-product-card">
          <h2>Create New Product</h2>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Product Name *</label><input type="text" name="name" value={formData.name} onChange={handleChange} required /></div>
            <div className="form-group"><label>Description *</label><textarea name="description" value={formData.description} onChange={handleChange} rows="4" required /></div>
            <div className="form-row">
              <div className="form-group"><label>Price (₹)</label><input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" /></div>
              <div className="form-group"><label>Launch Date *</label><input type="date" name="launchDate" value={formData.launchDate} onChange={handleChange} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Category *</label>
                <select name="category" value={formData.category} onChange={handleChange} required>
                  <option value="">Select</option>{categories.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Subcategory *</label>
                <select name="subcategory" value={formData.subcategory} onChange={handleChange} required disabled={!formData.category}>
                  <option value="">Select</option>{subcategories.map(s => <option key={s._id} value={s._id}>{s.title}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label>Target Market *</label><input type="text" name="targetMarket" value={formData.targetMarket} onChange={handleChange} placeholder="e.g., Young adults" required /></div>
            <div className="form-group"><label>Features</label>
              {formData.features.map((f,i) => (
                <div key={i} className="feature-input">
                  <input value={f} onChange={e => { const nf=[...formData.features]; nf[i]=e.target.value; setFormData({...formData,features:nf}); }} placeholder="Feature" />
                  <button type="button" onClick={() => setFormData({...formData,features:formData.features.filter((_,j)=>j!==i)})} className="btn-remove">✕</button>
                </div>
              ))}
              <button type="button" onClick={() => setFormData({...formData,features:[...formData.features,'']})} className="btn-add-feature">+ Add Feature</button>
            </div>
            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Creating...' : 'Create Product'}</button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default CreateProduct;
