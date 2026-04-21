// src/components/Cart.js
import React, { useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cart, loading, total, fetchCart, updateItem, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchCart(); }, [fetchCart]);

  if (!user) return (
    <div style={styles.center}>
      <p>Connectez-vous pour accéder à votre panier.</p>
      <button style={styles.btn} onClick={() => navigate('/login')}>Se connecter</button>
    </div>
  );

  if (loading) return <p style={styles.center}>Chargement…</p>;

  const items = cart.items || [];

  if (items.length === 0) return (
    <div style={styles.center}>
      <p style={{ fontSize: 18, color: '#6b7280' }}>Votre panier est vide.</p>
      <button style={styles.btn} onClick={() => navigate('/')}>Parcourir le catalogue</button>
    </div>
  );

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Mon panier ({items.length} article{items.length > 1 ? 's' : ''})</h2>

      <div style={styles.layout}>
        {/* Liste des articles */}
        <div style={styles.items}>
          {items.map(item => (
            <div key={item.product?._id} style={styles.row}>
              <img
                src={item.product?.imageUrl || 'https://via.placeholder.com/80'}
                alt={item.product?.name}
                style={styles.img}
              />
              <div style={styles.info}>
                <p style={styles.name}>{item.product?.name}</p>
                <p style={styles.cat}>{item.product?.category}</p>
              </div>
              <div style={styles.controls}>
                <button style={styles.qtyBtn} onClick={() => updateItem(item.product._id, item.quantity - 1)}>−</button>
                <span style={styles.qty}>{item.quantity}</span>
                <button style={styles.qtyBtn} onClick={() => updateItem(item.product._id, item.quantity + 1)}>+</button>
              </div>
              <p style={styles.subtotal}>{((item.product?.price ?? 0) * item.quantity).toFixed(2)} €</p>
              <button style={styles.remove} onClick={() => removeItem(item.product._id)}>✕</button>
            </div>
          ))}
        </div>

        {/* Récapitulatif */}
        <div style={styles.summary}>
          <h3 style={{ margin: '0 0 20px', fontSize: 18 }}>Récapitulatif</h3>
          <div style={styles.summaryRow}>
            <span>Sous-total</span>
            <span>{total.toFixed(2)} €</span>
          </div>
          <div style={styles.summaryRow}>
            <span>Livraison</span>
            <span style={{ color: '#16a34a' }}>Gratuite</span>
          </div>
          <div style={{ ...styles.summaryRow, ...styles.summaryTotal }}>
            <span>Total</span>
            <span>{total.toFixed(2)} €</span>
          </div>
          <button style={styles.checkoutBtn} onClick={() => navigate('/checkout')}>
            Commander →
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:         { maxWidth: 1100, margin: '0 auto', padding: '24px 16px' },
  title:        { fontSize: 24, fontWeight: 700, marginBottom: 28 },
  center:       { textAlign: 'center', padding: '60px 20px' },
  layout:       { display: 'flex', gap: 32, flexWrap: 'wrap' },
  items:        { flex: 1, minWidth: 300 },
  row:          { display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', borderBottom: '1px solid #f3f4f6' },
  img:          { width: 80, height: 80, objectFit: 'cover', borderRadius: 8 },
  info:         { flex: 1 },
  name:         { fontWeight: 600, margin: 0, fontSize: 15 },
  cat:          { fontSize: 12, color: '#9ca3af', margin: '4px 0 0' },
  controls:     { display: 'flex', alignItems: 'center', gap: 10 },
  qtyBtn:       { width: 30, height: 30, borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: 16 },
  qty:          { fontWeight: 600, minWidth: 20, textAlign: 'center' },
  subtotal:     { fontWeight: 700, color: '#2563eb', minWidth: 70, textAlign: 'right' },
  remove:       { background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 16 },
  summary:      { width: 280, background: '#f9fafb', borderRadius: 12, padding: 24, alignSelf: 'flex-start', border: '1px solid #e5e7eb' },
  summaryRow:   { display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 15 },
  summaryTotal: { fontWeight: 700, fontSize: 18, borderTop: '1px solid #e5e7eb', paddingTop: 12, marginTop: 4 },
  checkoutBtn:  { width: '100%', padding: '14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 16, fontWeight: 600, marginTop: 20 },
  btn:          { marginTop: 16, padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 15 },
};
