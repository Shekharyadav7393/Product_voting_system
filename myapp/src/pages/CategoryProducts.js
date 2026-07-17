import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const CategoryProducts = ({ user, logout }) => {
  const { categoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSub, setSelectedSub] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/categories/${categoryId}`).then(r=>r.json()),
      fetch(`${API_URL}/api/subcategories/category/${categoryId}`).then(r=>r.json())
    ]).then(([c,s]) => { setCategory(c); setSubcategories(Array.isArray(s)?s:[]); }).catch(console.error);
  }, [categoryId]);

  useEffect(() => {
    setLoading(true);
    const url = selectedSub ? `${API_URL}/api/products/subcategory/${selectedSub}` : `${API_URL}/api/products/category/${categoryId}`;
    fetch(url).then(r=>r.json()).then(d => setProducts(Array.isArray(d)?d:[])).catch(console.error).finally(() => setLoading(false));
  }, [selectedSub, categoryId]);

  const handleVote = async (productId, voteType) => {
    if (!user) { alert('Please login to vote'); return; }
    try {
      const r = await fetch(`${API_URL}/api/votes`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},
        body: JSON.stringify({ productId, voteType })
      });
      if (r.ok) {
        const url = selectedSub ? `${API_URL}/api/products/subcategory/${selectedSub}` : `${API_URL}/api/products/category/${categoryId}`;
        fetch(url).then(r=>r.json()).then(d => setProducts(Array.isArray(d)?d:[]));
      } else { const d = await r.json(); alert(d.message); }
    } catch { alert('Failed to vote'); }
  };

  return (
    <div className="category-products-container">
      <Navbar user={user} logout={logout} />
      <div className="cat-products-content" style={{paddingTop:32}}>
        <div className="category-page-header">
          <h1>{category?.title || 'Category Products'}</h1>
          {category?.description && <p>{category.description}</p>}
          {subcategories.length > 0 && (
            <div className="subcategory-filter">
              <label>Filter by Subcategory:</label>
              <select value={selectedSub} onChange={e => setSelectedSub(e.target.value)}>
                <option value="">All Subcategories</option>
                {subcategories.map(s => <option key={s._id} value={s._id}>{s.title}</option>)}
              </select>
            </div>
          )}
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="products-grid">
            {products.length === 0 ? <div className="no-products"><h3>No products in this category</h3></div> :
              products.map(p => (
                <div key={p._id} className="product-card">
                  <div className="product-image">
                    <img src={p.images?.[0] || `https://picsum.photos/300/200?random=${p._id}`} alt={p.name}
                      onError={e => { e.target.src=`https://via.placeholder.com/300x200/1a2236/8b5cf6?text=${encodeURIComponent(p.name.substring(0,15))}`; }} />
                  </div>
                  <div className="product-info">
                    <h3>{p.name}</h3>
                    <p className="company">{p.company?.companyName || p.company?.name}</p>
                    {p.price && <p className="price">₹{p.price}</p>}
                    <p className="subcategory">{p.subcategory?.title}</p>
                    <div className="vote-stats"><span>👍 {p.upvotes}</span><span>👎 {p.downvotes}</span></div>
                    <div className="product-actions">
                      {p.status === 'voting' && user && (
                        <div className="vote-buttons">
                          <button onClick={() => handleVote(p._id,'upvote')} className="btn-upvote">👍</button>
                          <button onClick={() => handleVote(p._id,'downvote')} className="btn-downvote">👎</button>
                        </div>
                      )}
                      <Link to={`/product/${p._id}`} className="btn-view">View Details</Link>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        )}
        <div className="back-to-categories"><Link to="/categories" className="btn-secondary">← Back to Categories</Link></div>
      </div>
      <Footer />
    </div>
  );
};
export default CategoryProducts;
