// src/pages/CheckoutPage.js
import React, { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import CheckoutForm from '../components/CheckoutForm';
import { checkout } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

export default function CheckoutPage() {
  const { cart, total, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [clientSecret, setClientSecret] = useState('');
  const [orderId,      setOrderId]      = useState('');
  const [address,      setAddress]      = useState({ street: '', city: '', zip: '', country: 'FR' });
  const [error,        setError]        = useState('');
  const [step,         setStep]         = useState(1); // 1 = adresse, 2 = paiement

  useEffect(() => {
    if (!user) navigate('/login');
    else fetchCart();
  }, [user]);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const res = await checkout({ shippingAddress: address });
      setClientSecret(res.data.clientSecret);
      setOrderId(res.data.orderId);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création de la commande');
    }
  };

  const items = cart.items || [];

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Passer la commande</h2>

      <div style={styles.layout}>
        {/* Étapes */}
        <div style={styles.main}>
          {step === 1 && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Adresse de livraison</h3>
              <form onSubmit={handleAddressSubmit} style={styles.form}>
                <input style={styles.input} placeholder="Rue et numéro" value={address.street}
                  onChange={e => setAddress(p => ({ ...p, street: e.target.value }))} required />
                <div style={{ display: 'flex', gap: 12 }}>
                  <input style={{ ...styles.input, flex: 1 }} placeholder="Ville" value={address.city}
                    onChange={e => setAddress(p => ({ ...p, city: e.target.value }))} required />
                  <input style={{ ...styles.input, width: 100 }} placeholder="Code postal" value={address.zip}
                    onChange={e => setAddress(p => ({ ...p, zip: e.target.value }))} required />
                </div>
                <input style={styles.input} placeholder="Pays" value={address.country}
                  onChange={e => setAddress(p => ({ ...p, country: e.target.value }))} required />
                {error && <p style={styles.error}>{error}</p>}
                <button type="submit" style={styles.btn}>Continuer vers le paiement →</button>
              </form>
            </div>
          )}

          {step === 2 && clientSecret && (
            <div style={styles.section}>
              <Elements stripe={stripePromise} options={{ clientSecret, locale: 'fr' }}>
                <CheckoutForm orderId={orderId} />
              </Elements>
            </div>
          )}
        </div>

        {/* Récapitulatif commande */}
        <div style={styles.summary}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>Votre commande</h3>
          {items.map(item => (
            <div key={item.product?._id} style={styles.item}>
              <span style={styles.itemName}>{item.product?.name} × {item.quantity}</span>
              <span style={styles.itemPrice}>{((item.product?.price ?? 0) * item.quantity).toFixed(2)} €</span>
            </div>
          ))}
          <div style={styles.totalRow}>
            <span style={{ fontWeight: 700 }}>Total</span>
            <span style={{ fontWeight: 700, color: '#2563eb', fontSize: 18 }}>{total.toFixed(2)} €</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:         { maxWidth: 1000, margin: '0 auto', padding: '32px 16px' },
  title:        { fontSize: 24, fontWeight: 700, marginBottom: 28 },
  layout:       { display: 'flex', gap: 32, flexWrap: 'wrap' },
  main:         { flex: 1, minWidth: 300 },
  section:      { background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: 24 },
  sectionTitle: { margin: '0 0 20px', fontSize: 16, fontWeight: 600 },
  form:         { display: 'flex', flexDirection: 'column', gap: 14 },
  input:        { padding: '12px 14px', fontSize: 15, borderRadius: 8, border: '1px solid #d1d5db' },
  error:        { color: '#dc2626', fontSize: 14, background: '#fef2f2', padding: '10px 14px', borderRadius: 8, margin: 0 },
  btn:          { padding: 14, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 16, fontWeight: 600 },
  summary:      { width: 280, background: '#f9fafb', borderRadius: 12, padding: 20, alignSelf: 'flex-start', border: '1px solid #e5e7eb' },
  item:         { display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 },
  itemName:     { color: '#374151', flex: 1 },
  itemPrice:    { fontWeight: 600 },
  totalRow:     { display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e5e7eb', paddingTop: 12, marginTop: 4 },
};
