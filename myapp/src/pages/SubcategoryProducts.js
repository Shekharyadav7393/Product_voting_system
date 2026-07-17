import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const SubcategoryProducts = ({ user, logout }) => {
  const { subcategoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [subcategory, setSubcategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myVotes, setMyVotes] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${API_URL}/api/subcategories/${subcategoryId}`).then(r=>r.json()),
      fetch(`${API_URL}/api/products/subcategory/${subcategoryId}`).then(r=>r.json())
    ]).then(([s,p]) => { setSubcategory(s); setProducts(Array.isArray(p)?p:[]); })
      .catch(console.error).finally(() => setLoading(false));
  }, [subcategoryId]);

  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/api/votes/my-votes`, { headers:{'Authorization':`Bearer ${localStorage.getItem('token')}`} })
      .then(r=>r.json()).then(d => {
        const m = {};
        (Array.isArray(d)?d:[]).forEach(v => { const pid = v.product?._id || v.product; if(pid) m[pid]=v.voteType; });
        setMyVotes(m);
      }).catch(() => {});
  }, [user]);

  const handleVote = async (productId, voteType) => {
    if (!user) { alert('Please login'); return; }
    try {
      const r = await fetch(`${API_URL}/api/votes`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},
        body: JSON.stringify({ productId, voteType })
      });
      if (r.ok) {
        setMyVotes(prev => ({...prev, [productId]: voteType}));
        fetch(`${API_URL}/api/products/subcategory/${subcategoryId}`).then(r=>r.json()).then(d => setProducts(Array.isArray(d)?d:[]));
        setNotification('✅ Vote recorded!'); setTimeout(() => setNotification(null), 3000);
      } else { const d = await r.json(); alert(d.message); }
    } catch { alert('Failed to vote'); }
  };

  if (loading) return <div className="app-loader"><div className="loader-spinner"></div></div>;

  return (
    <div className="subcategory-products-container">
      <Navbar user={user} logout={logout} />
      {notification && <div className="toast-notification">{notification}</div>}
      <div className="cat-products-content" style={{paddingTop:32}}>
        <div className="subcategory-header">
          <h1>{subcategory?.title}</h1>
          {subcategory?.description && <p>{subcategory.description}</p>}
          {subcategory?.categoryId && <p className="parent-category">Category: <Link to={`/category/${subcategory.categoryId._id}/products`}>{subcategory.categoryId.title}</Link></p>}
        </div>
        <div className="products-grid">
          {products.length === 0 ? <div className="no-products"><h3>No products here yet</h3></div> :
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
                  <div className="vote-stats">
                    <span>👍 {p.upvotes}</span><span>👎 {p.downvotes}</span>
                    {myVotes[p._id] && <span className="you-voted">You: {myVotes[p._id]==='upvote'?'👍':'👎'}</span>}
                  </div>
                  <div className="product-actions">
                    {p.status === 'voting' && user && !myVotes[p._id] && (
                      <div className="vote-buttons">
                        <button onClick={() => handleVote(p._id,'upvote')} className="btn-upvote">👍 Upvote</button>
                        <button onClick={() => handleVote(p._id,'downvote')} className="btn-downvote">👎 Downvote</button>
                      </div>
                    )}
                    {myVotes[p._id] && <span style={{fontSize:12,color:'var(--green)'}}>✓ Voted</span>}
                    <Link to={`/product/${p._id}`} className="btn-view">View Details</Link>
                  </div>
                </div>
              </div>
            ))
          }
        </div>
        <div className="back-navigation">
          <Link to="/categories" className="btn-secondary">← Categories</Link>
          {subcategory?.categoryId && <Link to={`/category/${subcategory.categoryId._id}/products`} className="btn-secondary">← {subcategory.categoryId.title}</Link>}
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default SubcategoryProducts;
