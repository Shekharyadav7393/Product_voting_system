import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const Home = ({ user, logout }) => {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/products/trending`).then(r=>r.json()).catch(()=>[]),
      fetch(`${API_URL}/api/settings`).then(r=>r.json()).catch(()=>({}))
    ]).then(([prods, s]) => {
      setTrendingProducts(Array.isArray(prods) ? prods.slice(0,6) : []);
      setSettings(s || {});
      // Apply dynamic colors
      if (s?.primaryColor) document.documentElement.style.setProperty('--purple', s.primaryColor);
      if (s?.secondaryColor) document.documentElement.style.setProperty('--blue', s.secondaryColor);
      if (s?.bgColor) document.documentElement.style.setProperty('--bg', s.bgColor);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="home-container">
      <Navbar user={user} logout={logout} />
      <section className="hero">
        <h2>{settings.heroTitle || 'Shape the Future of Products'}</h2>
        <p>{settings.heroSubtitle || 'Vote on upcoming products and help companies understand what the market really needs. Your voice matters!'}</p>
        <div className="hero-actions">
          <Link to="/products" className="btn-primary">Browse Products</Link>
          {!user && <Link to="/register" className="btn-secondary">Get Started</Link>}
        </div>
      </section>
      <section className="features-section">
        <h2>Why {settings.siteName || 'ProductVote'}?</h2>
        <div className="feature-grid">
          <div className="feature-card"><div className="icon">🎯</div><h3>Vote on Products</h3><p>Express your opinion and help companies make better decisions.</p></div>
          <div className="feature-card"><div className="icon">🏢</div><h3>Company Dashboard</h3><p>Companies can create products and track voting results.</p></div>
          <div className="feature-card"><div className="icon">📊</div><h3>Real-time Analytics</h3><p>See voting trends and market insights in real-time.</p></div>
          <div className="feature-card"><div className="icon">💬</div><h3>Share Feedback</h3><p>Leave comments and ratings to help improve products.</p></div>
        </div>
      </section>
      <section className="trending-section">
        <h2>🔥 Trending Products</h2>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="products-grid">
            {trendingProducts.map(p => (
              <div key={p._id} className="product-card">
                <div className="product-image">
                  <img src={p.images?.[0] || `https://picsum.photos/300/200?random=${p._id}`} alt={p.name}
                    onError={e => { e.target.src=`https://via.placeholder.com/300x200/1a2236/8b5cf6?text=${encodeURIComponent(p.name.substring(0,15))}`; }} />
                </div>
                <div className="product-info">
                  <h3>{p.name}</h3>
                  <p className="company">{p.company?.companyName||p.company?.name}</p>
                  {p.price && <p className="price">₹{p.price}</p>}
                  <div className="vote-stats"><span>👍 {p.upvotes}</span><span>👎 {p.downvotes}</span></div>
                  <Link to={`/product/${p._id}`} className="btn-view">View Details</Link>
                </div>
              </div>
            ))}
          </div>
        )}
        {trendingProducts.length === 0 && !loading && <div className="no-products"><h3>No products yet</h3><p>Products will appear here once added.</p></div>}
        <div className="section-cta"><Link to="/products" className="btn-primary">View All Products</Link></div>
      </section>
      <Footer settings={settings} />
    </div>
  );
};
export default Home;