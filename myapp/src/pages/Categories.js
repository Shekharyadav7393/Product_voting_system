import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const Categories = ({ user, logout }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/categories`).then(r => r.json()).then(d => setCategories(Array.isArray(d)?d:[]))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="categories-container">
      <Navbar user={user} logout={logout} />
      <div className="categories-header"><h1>Product Categories</h1><p>Browse products by category and vote on upcoming launches</p></div>
      <div className="categories-content">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="categories-grid">
            {categories.map(c => (
              <div key={c._id} className="category-card">
                <div className="category-info">
                  <h2>{c.title}</h2>
                  {c.description && <p>{c.description}</p>}
                </div>
                <div className="category-actions">
                  <Link to={`/category/${c._id}/products`} className="btn-primary">View Products</Link>
                </div>
              </div>
            ))}
          </div>
        )}
        {categories.length === 0 && !loading && <div className="no-categories"><h3>No categories yet</h3><p>Categories will appear once created by admin.</p></div>}
        <div className="back-to-home"><Link to="/" className="btn-secondary">← Back to Home</Link></div>
      </div>
      <Footer />
    </div>
  );
};
export default Categories;
