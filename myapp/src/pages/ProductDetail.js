import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const ProductDetail = ({ user, logout }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchProduct(); if (user) fetchUserVote(); }, [id, user]);

  const fetchProduct = async () => {
    try { const r = await fetch(`${API_URL}/api/products/${id}`); setProduct(await r.json()); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };
  const fetchUserVote = async () => {
    try {
      const r = await fetch(`${API_URL}/api/votes/my-votes`, { headers:{'Authorization':`Bearer ${localStorage.getItem('token')}`} });
      const d = await r.json();
      setUserVote((Array.isArray(d) ? d : []).find(v => v.product?._id === id || v.product === id));
    } catch {}
  };

  const handleVote = async (voteType) => {
    if (!user) { alert('Please login to vote'); return; }
    setVoting(true);
    try {
      const r = await fetch(`${API_URL}/api/votes`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},
        body: JSON.stringify({ productId:id, voteType, comment:comment.trim()||undefined, rating:rating||undefined })
      });
      const d = await r.json();
      if (r.ok) { fetchProduct(); fetchUserVote(); setComment(''); setRating(0); }
      else alert(d.message);
    } catch { alert('Failed to vote'); } finally { setVoting(false); }
  };

  const handleRemoveVote = async () => {
    setVoting(true);
    try {
      const r = await fetch(`${API_URL}/api/votes/${id}`, { method:'DELETE', headers:{'Authorization':`Bearer ${localStorage.getItem('token')}`} });
      if (r.ok) { fetchProduct(); fetchUserVote(); }
    } catch {} finally { setVoting(false); }
  };

  if (loading) return <div className="app-loader"><div className="loader-spinner"></div></div>;
  if (!product) return <div className="error">Product not found</div>;

  return (
    <div className="product-detail-container">
      <Navbar user={user} logout={logout} />
      <div className="product-detail-content" style={{paddingTop:32}}>
        <div className="product-detail">
          <div className="product-images">
            <img src={product.images?.[0] || `https://picsum.photos/400/300?random=${product._id}`} alt={product.name}
              onError={e => { e.target.src=`https://via.placeholder.com/400x300/1a2236/8b5cf6?text=${encodeURIComponent(product.name.substring(0,20))}`; }} />
          </div>
          <div className="product-info">
            <h1>{product.name}</h1>
            <p className="company">by {product.company?.companyName || product.company?.name}</p>
            <p className="category">{product.category?.title} {product.subcategory ? `› ${product.subcategory.title}` : ''}</p>
            {product.price && <p className="price">₹{product.price}</p>}
            <div className="description"><h3>Description</h3><p>{product.description}</p></div>
            {product.features?.length > 0 && <div className="features"><h3>Features</h3><ul>{product.features.map((f,i) => <li key={i}>{f}</li>)}</ul></div>}
            <div className="product-meta-detail">
              <p><strong>Target Market:</strong> {product.targetMarket}</p>
              <p><strong>Launch Date:</strong> {new Date(product.launchDate).toLocaleDateString()}</p>
              <p><strong>Status:</strong> <span className={`status ${product.status}`}>{product.status}</span></p>
            </div>
            <div className="vote-section">
              <h3 style={{marginBottom:16}}>Voting Results</h3>
              <div className="vote-grid">
                <div className="vote-item"><span className="vote-label">👍 Upvotes</span><span className="vote-count">{product.upvotes}</span></div>
                <div className="vote-item"><span className="vote-label">👎 Downvotes</span><span className="vote-count">{product.downvotes}</span></div>
                <div className="vote-item"><span className="vote-label">Total</span><span className="vote-count">{product.totalVotes}</span></div>
                {product.averageRating > 0 && <div className="vote-item"><span className="vote-label">Rating</span><span className="vote-count">{product.averageRating.toFixed(1)}/5</span></div>}
              </div>
              {product.status === 'voting' && user && (
                <div className="vote-form">
                  <h4>Cast Your Vote</h4>
                  {userVote ? (
                    <div className="current-vote">
                      <p>You voted: <strong>{userVote.voteType === 'upvote' ? '👍 Upvote' : '👎 Downvote'}</strong></p>
                      {userVote.comment && <p>Comment: {userVote.comment}</p>}
                      <button onClick={handleRemoveVote} disabled={voting} className="btn-remove-vote">Remove Vote</button>
                    </div>
                  ) : (
                    <div>
                      <div className="vote-buttons" style={{marginBottom:16}}>
                        <button onClick={() => handleVote('upvote')} disabled={voting} className="btn-upvote">👍 Upvote</button>
                        <button onClick={() => handleVote('downvote')} disabled={voting} className="btn-downvote">👎 Downvote</button>
                      </div>
                      <div className="form-group"><label>Rating</label>
                        <select value={rating} onChange={e => setRating(parseInt(e.target.value))}>
                          <option value={0}>Select</option><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option>
                        </select>
                      </div>
                      <div className="form-group"><label>Comment (Optional)</label>
                        <textarea value={comment} onChange={e => setComment(e.target.value)} rows="3" placeholder="Share your thoughts..." />
                      </div>
                    </div>
                  )}
                </div>
              )}
              {!user && product.status === 'voting' && <div className="login-prompt"><p>Please <button onClick={() => navigate('/login')} className="btn-link">login</button> to vote.</p></div>}
            </div>
          </div>
        </div>
        <div className="actions">
          <button onClick={() => navigate('/products')} className="btn-secondary">Back to Products</button>
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default ProductDetail;