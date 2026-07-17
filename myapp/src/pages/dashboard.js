import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const Dashboard = ({ user, logout }) => {
  const [userVotes, setUserVotes] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch(`${API_URL}/api/votes/my-votes`, { headers:{'Authorization':`Bearer ${localStorage.getItem('token')}`} }).then(r=>r.json()).catch(()=>[]),
      fetch(`${API_URL}/api/products`).then(r=>r.json()).catch(()=>[]),
      fetch(`${API_URL}/api/products/trending`).then(r=>r.json()).catch(()=>[])
    ]).then(([votes, prods, trending]) => {
      setUserVotes(Array.isArray(votes)?votes:[]);
      setAllProducts(Array.isArray(prods)?prods.slice(0,10):[]);
      setTrendingProducts(Array.isArray(trending)?trending.slice(0,10):[]);
    }).finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="auth-container"><div className="auth-card"><h2>Please Login</h2><Link to="/login" className="btn-primary">Login</Link></div></div>;
  if (loading) return <div className="app-loader"><div className="loader-spinner"></div></div>;

  return (
    <div className="dashboard-container">
      <Navbar user={user} logout={logout} />
      <div className="dashboard-content">
        <div className="dashboard-tabs">
          {['overview','products','trending','my-activity'].map(t => (
            <button key={t} className={`tab-btn ${activeTab===t?'active':''}`} onClick={() => setActiveTab(t)}>
              {t==='overview'?'Overview':t==='products'?'All Products':t==='trending'?'Trending':'My Activity'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h2>Profile</h2>
              <div className="profile-info">
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
                {user.companyName && <p><strong>Company:</strong> {user.companyName}</p>}
              </div>
            </div>
            <div className="dashboard-card">
              <h2>Quick Stats</h2>
              <div className="stats-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(100px,1fr))',gap:12,marginTop:12}}>
                <div className="stat-item"><h3>{userVotes.length}</h3><p>Votes Cast</p></div>
                <div className="stat-item"><h3>{allProducts.length}</h3><p>Products</p></div>
                <div className="stat-item"><h3>{trendingProducts.length}</h3><p>Trending</p></div>
              </div>
            </div>
            <div className="dashboard-card">
              <h2>Quick Actions</h2>
              <div className="quick-actions">
                <Link to="/products" className="btn-secondary">Browse Products</Link>
                {user.role === 'company' && <Link to="/create-product" className="btn-primary">Create Product</Link>}
                <Link to="/leaderboard" className="btn-secondary">Leaderboard</Link>
                {user.role === 'admin' && <Link to="/admin" className="btn-primary">🛡️ Admin Panel</Link>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div><div className="section-header"><h2>All Products ({allProducts.length})</h2><Link to="/products" className="btn-primary">View All</Link></div>
            <div className="products-grid">{allProducts.map(p => (
              <div key={p._id} className="product-card">
                <div className="product-image"><img src={p.images?.[0]||`https://picsum.photos/300/200?random=${p._id}`} alt={p.name} onError={e=>{e.target.src=`https://via.placeholder.com/300x200/1a2236/8b5cf6?text=P`;}}/></div>
                <div className="product-info"><h3>{p.name}</h3><p className="company">{p.company?.companyName||p.company?.name}</p><div className="vote-stats"><span>👍{p.upvotes}</span><span>👎{p.downvotes}</span></div><Link to={`/product/${p._id}`} className="btn-view">View</Link></div>
              </div>
            ))}</div>
          </div>
        )}

        {activeTab === 'trending' && (
          <div><div className="section-header"><h2>Trending ({trendingProducts.length})</h2></div>
            <div className="products-grid">{trendingProducts.map(p => (
              <div key={p._id} className="product-card trending"><div className="trending-badge">🔥 Trending</div>
                <div className="product-image"><img src={p.images?.[0]||`https://picsum.photos/300/200?random=${p._id}`} alt={p.name} onError={e=>{e.target.src=`https://via.placeholder.com/300x200/1a2236/8b5cf6?text=T`;}}/></div>
                <div className="product-info"><h3>{p.name}</h3><div className="vote-stats"><span>👍{p.upvotes}</span><span>👎{p.downvotes}</span></div><Link to={`/product/${p._id}`} className="btn-view">View</Link></div>
              </div>
            ))}</div>
          </div>
        )}

        {activeTab === 'my-activity' && (
          <div className="dashboard-card">
            <h2>My Votes ({userVotes.length})</h2>
            {userVotes.length === 0 ? <p style={{color:'var(--text2)'}}>No votes yet.</p> :
              userVotes.map(v => (
                <div key={v._id} className="vote-item-dash">
                  <h3>{v.product?.name || 'Product'}</h3>
                  <p style={{color:'var(--text2)'}}>Vote: <span className={v.voteType}>{v.voteType==='upvote'?'👍 Upvote':'👎 Downvote'}</span></p>
                  {v.comment && <p style={{color:'var(--text2)'}}>Comment: {v.comment}</p>}
                  {v.rating && <p style={{color:'var(--text2)'}}>Rating: {v.rating}/5</p>}
                  <Link to={`/product/${v.product?._id}`} className="btn-view">View Product</Link>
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
export default Dashboard;