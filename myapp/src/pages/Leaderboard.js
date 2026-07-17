import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const Leaderboard = ({ user, logout }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/products/trending`).then(r => r.json())
      .then(d => setProducts(Array.isArray(d) ? d : []))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const getRankClass = (i) => i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : '';
  const getMedal = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`;

  return (
    <div className="leaderboard-container">
      <Navbar user={user} logout={logout} />
      <div className="leaderboard-header"><h1>🏆 Leaderboard</h1><p>Top voted products ranked by community engagement</p></div>
      <div className="leaderboard-content">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="leaderboard-list">
            {products.length === 0 && <div className="no-products"><h3>No products yet</h3></div>}
            {products.map((p, i) => (
              <Link key={p._id} to={`/product/${p._id}`} style={{textDecoration:'none',color:'inherit'}}>
                <div className={`leaderboard-item ${getRankClass(i)}`}>
                  <div className="rank">{getMedal(i)}</div>
                  <div className="product-image" style={{width:60,height:60,minWidth:60,borderRadius:8,overflow:'hidden'}}>
                    <img src={p.images?.[0] || `https://picsum.photos/60/60?random=${p._id}`} alt={p.name}
                      onError={e => { e.target.src=`https://via.placeholder.com/60x60/1a2236/8b5cf6?text=${i+1}`; }}
                      style={{width:'100%',height:'100%',objectFit:'cover'}} />
                  </div>
                  <div className="lb-info">
                    <h3>{p.name}</h3>
                    <p>{p.company?.companyName || p.company?.name} • {p.category?.title}</p>
                  </div>
                  <div className="lb-stats">
                    <div className="lb-stat"><div className="num" style={{color:'#22c55e'}}>👍 {p.upvotes}</div><div className="label">Upvotes</div></div>
                    <div className="lb-stat"><div className="num">{p.totalVotes}</div><div className="label">Total</div></div>
                    <div className="lb-stat"><div className="num" style={{color:'#8b5cf6'}}>{p.totalVotes > 0 ? Math.round((p.upvotes/p.totalVotes)*100) : 0}%</div><div className="label">Score</div></div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};
export default Leaderboard;
