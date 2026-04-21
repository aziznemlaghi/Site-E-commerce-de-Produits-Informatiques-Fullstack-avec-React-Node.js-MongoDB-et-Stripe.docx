// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true); setError('');
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={formStyles.page}>
      <div style={formStyles.card}>
        <h2 style={formStyles.title}>Connexion</h2>
        <form onSubmit={handleSubmit} style={formStyles.form}>
          <input style={formStyles.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          <input style={formStyles.input} type="password" placeholder="Mot de passe" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
          {error && <p style={formStyles.error}>{error}</p>}
          <button style={formStyles.btn} disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>
        </form>
        <p style={formStyles.switch}>Pas de compte ? <Link to="/register">S'inscrire</Link></p>
      </div>
    </div>
  );
}
