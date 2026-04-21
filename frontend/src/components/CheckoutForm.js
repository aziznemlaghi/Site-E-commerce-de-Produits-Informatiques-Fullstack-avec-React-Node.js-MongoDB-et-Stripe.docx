// src/components/CheckoutForm.js
import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CheckoutForm({ orderId }) {
  const stripe    = useStripe();
  const elements  = useElements();
  const navigate  = useNavigate();
  const { emptyCart } = useCart();

  const [message,     setMessage]     = useState('');
  const [isLoading,   setIsLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    setMessage('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/order-confirmation/${orderId}`,
      },
      redirect: 'if_required',
    });

    if (error) {
      setMessage(error.message);
    } else if (paymentIntent?.status === 'succeeded') {
      await emptyCart();
      navigate(`/order-confirmation/${orderId}`);
    } else {
      setMessage('Statut inattendu. Veuillez réessayer.');
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Informations de paiement</h3>
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>

      {message && <p style={styles.error}>{message}</p>}

      <button
        type="submit"
        disabled={isLoading || !stripe || !elements}
        style={{ ...styles.btn, ...(isLoading ? styles.btnLoading : {}) }}
      >
        {isLoading ? 'Traitement en cours…' : 'Confirmer le paiement'}
      </button>

      <p style={styles.hint}>
        🔒 Paiement sécurisé par Stripe. Carte de test : 4242 4242 4242 4242
      </p>
    </form>
  );
}

const styles = {
  form:         { display: 'flex', flexDirection: 'column', gap: 20 },
  section:      { background: '#f9fafb', borderRadius: 10, padding: 20, border: '1px solid #e5e7eb' },
  sectionTitle: { margin: '0 0 16px', fontSize: 16, fontWeight: 600 },
  error:        { color: '#dc2626', fontSize: 14, background: '#fef2f2', padding: '10px 14px', borderRadius: 8 },
  btn:          { padding: '14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 16, fontWeight: 600 },
  btnLoading:   { background: '#93c5fd', cursor: 'not-allowed' },
  hint:         { fontSize: 12, color: '#9ca3af', textAlign: 'center', margin: 0 },
};
