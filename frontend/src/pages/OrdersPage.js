// src/pages/OrdersPage.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyOrders } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_LABELS = {
  pending:   { label: 'En attente',   color: '#f59e0b', bg: '#fffbeb' },
  paid:      { label: 'Payée',        color: '#16a34a', bg: '#f0fdf4' },
  shipped:   { label: 'Expédiée',     color: '#2563eb', bg: '#eff6ff' },
  delivered: { label: 'Livrée',       color: '#7c3aed', bg: '#f5f3ff' },
  cancelled: { label: 'Annulée',      color: '#dc2626', bg: '#fef2f2' },
};

export default function OrdersPage() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return navigate('/login');
    getMyOrders().then(res => setOrders(res.data)).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p style={{ textAlign: 'center', padding: 40 }}>Chargement…</p>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 16px' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 28 }}>Mes commandes</h2>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p style={{ color: '#6b7280', marginBottom: 16 }}>Aucune commande pour le moment.</p>
          <button style={{ padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}
            onClick={() => navigate('/')}>Découvrir le catalogue</button>
        </div>
      ) : (
        orders.map(order => {
          const s = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
          return (
            <div key={order._id} style={styles.card} onClick={() => navigate(`/order-confirmation/${order._id}`)}>
              <div style={styles.header}>
                <div>
                  <p style={styles.orderId}>Commande #{order._id.slice(-8).toUpperCase()}</p>
                  <p style={styles.date}>{new Date(order.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ ...styles.badge, color: s.color, background: s.bg }}>{s.label}</span>
                  <span style={styles.total}>{order.totalAmount.toFixed(2)} €</span>
                </div>
              </div>
              <div style={styles.items}>
                {order.items?.map((item, i) => (
                  <span key={i} style={styles.itemChip}>{item.name} × {item.quantity}</span>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

const styles = {
  card:    { background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '18px 20px', marginBottom: 16, cursor: 'pointer' },
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  orderId: { fontWeight: 700, margin: 0, fontSize: 15 },
  date:    { fontSize: 13, color: '#9ca3af', margin: '4px 0 0' },
  badge:   { fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 20 },
  total:   { fontWeight: 700, fontSize: 18, color: '#2563eb' },
  items:   { display: 'flex', gap: 8, flexWrap: 'wrap' },
  itemChip:{ fontSize: 13, background: '#f3f4f6', padding: '4px 10px', borderRadius: 20, color: '#374151' },
};
