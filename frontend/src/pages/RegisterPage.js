// src/pages/RegisterPage.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const formStyles = {
  page:   { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 60px)', padding: 20, background: '#f9fafb' },
  card:   { background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '36px 32px', width: '100%', maxWidth: 420 },
  title:  { fontSize: 24, fontWeight: 700, marginBottom: 28, textAlign: 'center' },
  form:   { display: 'flex', flexDirection: 'column', gap: 14 },
  input:  { padding: '12px 14px', fontSize: 15, borderRadius: 8, border: '1px solid #d1d5db', outline: 'none' },
  btn:    { padding: 14, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 16, fontWeight: 600 },
  error:  { color: '#dc2626', fontSize: 14, background: '#fef2f2', padding: '10px 14px', borderRadius: 8, margin: 0 },
  switch: { textAlign: 'center', marginTop: 18, fontSize: 14, color: '#6b7280' },
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form,    setForm]    = useState({ name: '', email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Mot de passe : 6 caractères minimum');
    try {
      setLoading(true); setError('');
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={formStyles.page}>
      <div style={formStyles.card}>
        <h2 style={formStyles.title}>Créer un compte</h2>
        <form onSubmit={handleSubmit} style={formStyles.form}>
          <input style={formStyles.input} type="text" placeholder="Nom complet" value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          <input style={formStyles.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          <input style={formStyles.input} type="password" placeholder="Mot de passe (6+ caractères)" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
          {error && <p style={formStyles.error}>{error}</p>}
          <button style={formStyles.btn} disabled={loading}>{loading ? 'Création…' : 'S\'inscrire'}</button>
        </form>
        <p style={formStyles.switch}>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  );
}
