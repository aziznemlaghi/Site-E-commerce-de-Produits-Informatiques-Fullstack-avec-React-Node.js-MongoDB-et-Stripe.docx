// src/components/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount }    = useCart();
  const navigate         = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>💻 TechShop</Link>
      <div style={styles.right}>
        <Link to="/" style={styles.link}>Catalogue</Link>

        <Link to="/cart" style={styles.cartLink}>
          🛒
          {itemCount > 0 && <span style={styles.badge}>{itemCount}</span>}
        </Link>

        {user ? (
          <>
            <Link to="/orders" style={styles.link}>{user.name}</Link>
            <button style={styles.logoutBtn} onClick={handleLogout}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login"    style={styles.link}>Connexion</Link>
            <Link to="/register" style={{ ...styles.link, ...styles.signupBtn }}>Inscription</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav:       { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: 60, background: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 100 },
  logo:      { fontSize: 20, fontWeight: 700, color: '#2563eb', textDecoration: 'none' },
  right:     { display: 'flex', alignItems: 'center', gap: 20 },
  link:      { textDecoration: 'none', color: '#374151', fontSize: 14, fontWeight: 500 },
  cartLink:  { position: 'relative', fontSize: 20, textDecoration: 'none' },
  badge:     { position: 'absolute', top: -8, right: -8, background: '#2563eb', color: '#fff', fontSize: 10, fontWeight: 700, width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoutBtn: { background: 'none', border: '1px solid #d1d5db', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 14, color: '#374151' },
  signupBtn: { background: '#2563eb', color: '#fff', padding: '8px 16px', borderRadius: 8 },
};
