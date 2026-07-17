import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/home.js';
import Dashboard from './pages/dashboard.js';
import Login from './pages/Login.js';
import Register from './pages/Register.js';
import ProductList from './pages/ProductList.js';
import ProductDetail from './pages/ProductDetail.js';
import CreateProduct from './pages/CreateProduct.js';
import Categories from './pages/Categories.js';
import CategoryProducts from './pages/CategoryProducts.js';
import SubcategoryProducts from './pages/SubcategoryProducts.js';
import Leaderboard from './pages/Leaderboard.js';
import AdminPanel from './pages/AdminPanel.js';
import RequireAuth from './components/RequireAuth.js';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    setLoading(false);
  }, []);
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  if (loading) return <div className="app-loader"><div className="loader-spinner"></div><p>Loading...</p></div>;
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home user={user} logout={logout} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register setUser={setUser} />} />
        <Route path="/products" element={<ProductList user={user} logout={logout} />} />
        <Route path="/product/:id" element={<ProductDetail user={user} logout={logout} />} />
        
        {/* Guarded routes */}
        <Route path="/create-product" element={
          <RequireAuth allowedRoles={['company']}>
            <CreateProduct user={user} logout={logout} />
          </RequireAuth>
        } />
        <Route path="/dashboard" element={
          <RequireAuth>
            <Dashboard user={user} logout={logout} />
          </RequireAuth>
        } />
        <Route path="/admin" element={
          <RequireAuth allowedRoles={['admin']}>
            <AdminPanel user={user} logout={logout} />
          </RequireAuth>
        } />

        <Route path="/categories" element={<Categories user={user} logout={logout} />} />
        <Route path="/category/:categoryId/products" element={<CategoryProducts user={user} logout={logout} />} />
        <Route path="/subcategory/:subcategoryId/products" element={<SubcategoryProducts user={user} logout={logout} />} />
        <Route path="/leaderboard" element={<Leaderboard user={user} logout={logout} />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
