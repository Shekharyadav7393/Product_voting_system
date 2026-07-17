import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, logout }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🗳️</span>
          <span className="logo-text">Product<span className="logo-accent">Vote</span></span>
        </Link>
        <nav className="navbar-links">
          <Link to="/products" className={`nav-link ${isActive('/products') ? 'active' : ''}`}>Products</Link>
          <Link to="/categories" className={`nav-link ${isActive('/categories') ? 'active' : ''}`}>Categories</Link>
          <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}>Leaderboard</Link>
        </nav>
        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">{user.name}</Link>
              <button onClick={logout} className="btn-nav-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link nav-login">Login</Link>
              <Link to="/register" className="btn-get-started">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
