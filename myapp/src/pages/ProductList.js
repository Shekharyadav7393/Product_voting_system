import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const ProductList = ({ user, logout }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchProducts(); }, [filter, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      params.append('sort', sortBy);
      const res = await fetch(`${API_URL}/api/products?${params}`);
      const data = await res.json();
      if (res.ok) setProducts(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleVote = async (productId, voteType) => {
    if (!user) { alert('Please login to vote'); return; }
    try {
      const res = await fetch(`${API_URL}/api/votes`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},
        body: JSON.stringify({ productId, voteType })
      });
      if (res.ok) fetchProducts();
      else { const d = await res.json(); alert(d.message || 'Already voted'); }
    } catch { alert('Failed to vote'); }
  };

  return (
    <div className="product-list-container">
      <Navbar user={user} logout={logout} />
      <div className="product-list-content" style={{paddingTop:32}}>
        <div className="page-header">
          <h1>All Products</h1>
          <div className="filters">
            <div className="filter-group"><label>Status</label>
              <select value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All</option><option value="voting">Voting</option><option value="launched">Launched</option><option value="draft">Draft</option>
              </select>
            </div>
            <div className="filter-group"><label>Sort</label>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="most-voted">Most Voted</option>
              </select>
            </div>
          </div>
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="products-grid">
            {products.length === 0 ? <div className="no-products"><h3>No products found</h3></div> :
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
                    <div className="product-meta">
                      <span className={`status ${p.status}`}>{p.status}</span>
                      <span className="category">{p.category?.title}</span>
                    </div>
                    <div className="vote-stats">
                      <span>👍 {p.upvotes}</span><span>👎 {p.downvotes}</span>
                    </div>
                    <div className="product-actions">
                      {user && p.status === 'voting' && (
                        <div className="vote-buttons">
                          <button onClick={() => handleVote(p._id,'upvote')} className="btn-upvote">👍 Upvote</button>
                          <button onClick={() => handleVote(p._id,'downvote')} className="btn-downvote">👎 Downvote</button>
                        </div>
                      )}
                      {!user && <p className="login-prompt" style={{fontSize:12,padding:'6px 10px'}}>Login to vote</p>}
                      <Link to={`/product/${p._id}`} className="btn-view">View Details</Link>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};
export default ProductList;