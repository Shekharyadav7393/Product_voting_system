import React from 'react';
import { Link } from 'react-router-dom';

const Footer = ({ settings }) => {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon">🗳️</span>
              <span className="logo-text">{settings?.siteName || 'Product'}<span className="logo-accent">Vote</span></span>
            </div>
            <p className="footer-desc">A community-driven platform to discover, evaluate, and vote on the next big products.</p>
          </div>
          <div className="footer-col">
            <h4>EXPLORE</h4>
            <Link to="/products">All Products</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/leaderboard">Leaderboard</Link>
          </div>
          <div className="footer-col">
            <h4>ACCOUNT</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
          <div className="footer-col">
            <h4>PROJECT</h4>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="#docs">Documentation</a>
            <a href="#api">API</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="footer-inner">
          <p>&copy; {new Date().getFullYear()} {settings?.siteName || 'ProductVote'}. {settings?.footerText || 'Building the Future.'}</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
