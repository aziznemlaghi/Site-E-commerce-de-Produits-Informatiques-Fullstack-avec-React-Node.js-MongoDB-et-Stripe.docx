// src/pages/OrderConfirmationPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder } from '../api';

export default function OrderConfirmationPage() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(id).then(res => setOrder(res.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p style={{ textAlign: 'center', padding: 60 }}>Chargement…</p>;
  if (!order)  return <p style={{ textAlign: 'center', padding: 60, color: '#dc2626' }}>Commande introuvable.</p>;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>✅</div>
        <h2 style={styles.title}>Commande confirmée !</h2>
        <p style={styles.sub}>Merci pour votre achat. Votre commande a bien été enregistrée.</p>

        <div style={styles.info}>
          <div style={styles.row}><span>Référence</span><span style={{ fontFamily: 'monospace' }}>#{order._id.slice(-10).toUpperCase()}</span></div>
          <div style={styles.row}><span>Date</span><span>{new Date(order.createdAt).toLocaleDateString('fr-FR')}</span></div>
          <div style={styles.row}><span>Statut</span><span style={{ color: '#16a34a', fontWeight: 600 }}>{order.status === 'paid' ? 'Payée' : order.status}</span></div>
          <div style={styles.row}><span>Total</span><span style={{ fontWeight: 700, color: '#2563eb', fontSize: 18 }}>{order.totalAmount.toFixed(2)} €</span></div>
        </div>

        <h3 style={{ marginBottom: 12, fontSize: 15 }}>Articles commandés</h3>
        {order.items.map((item, i) => (
          <div key={i} style={styles.item}>
            <span>{item.name} × {item.quantity}</span>
            <span>{(item.priceAtPurchase * item.quantity).toFixed(2)} €</span>
          </div>
        ))}

        <div style={styles.actions}>
          <button style={styles.btn} onClick={() => navigate('/orders')}>Voir mes commandes</button>
          <button style={styles.btnSecondary} onClick={() => navigate('/')}>Continuer mes achats</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:        { display: 'flex', justifyContent: 'center', padding: '40px 16px', minHeight: 'calc(100vh - 60px)', background: '#f9fafb' },
  card:        { background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '40px 32px', maxWidth: 520, width: '100%', textAlign: 'center' },
  icon:        { fontSize: 48, marginBottom: 16 },
  title:       { fontSize: 24, fontWeight: 700, margin: '0 0 8px' },
  sub:         { color: '#6b7280', marginBottom: 28 },
  info:        { background: '#f9fafb', borderRadius: 10, padding: '16px 20px', marginBottom: 24, textAlign: 'left' },
  row:         { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: 14 },
  item:        { display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '6px 0', color: '#374151' },
  actions:     { display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' },
  btn:         { flex: 1, padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 },
  btnSecondary:{ flex: 1, padding: '12px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer' },
};
