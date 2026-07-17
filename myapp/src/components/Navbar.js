import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, logout }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMobile}>
          <span className="logo-icon">🗳️</span>
          <span className="logo-text">Product<span className="logo-accent">Vote</span></span>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span className={`hamburger ${mobileOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <nav className={`navbar-links ${mobileOpen ? 'mobile-open' : ''}`}>
          <Link to="/products" className={`nav-link ${isActive('/products') ? 'active' : ''}`} onClick={closeMobile}>Products</Link>
          <Link to="/categories" className={`nav-link ${isActive('/categories') ? 'active' : ''}`} onClick={closeMobile}>Categories</Link>
          <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`} onClick={closeMobile}>Leaderboard</Link>

          {/* Mobile-only auth links */}
          <div className="mobile-auth-links">
            {user ? (
              <>
                <Link to="/dashboard" className="nav-link" onClick={closeMobile}>{user.name}</Link>
                {user.role === 'admin' && <Link to="/admin" className="nav-link" onClick={closeMobile}>Admin</Link>}
                <button onClick={() => { logout(); closeMobile(); }} className="btn-nav-logout">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link nav-login" onClick={closeMobile}>Login</Link>
                <Link to="/register" className="btn-get-started" onClick={closeMobile}>Get Started</Link>
              </>
            )}
          </div>
        </nav>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">{user.name}</Link>
              {user.role === 'admin' && <Link to="/admin" className="nav-link" style={{fontSize:'13px',color:'#f59e0b',fontWeight:600}}>Admin</Link>}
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
