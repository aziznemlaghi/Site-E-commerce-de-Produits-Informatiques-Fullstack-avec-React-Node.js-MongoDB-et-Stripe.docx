// src/components/ProductList.js
import React, { useEffect, useState } from 'react';
import { getProducts } from '../api';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['Tous', 'PC', 'Tablette', 'Fourniture'];

export default function ProductList() {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [category,  setCategory]  = useState('Tous');
  const [search,    setSearch]    = useState('');
  const [added,     setAdded]     = useState({});

  useEffect(() => {
    fetchProducts();
  }, [category, search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'Tous') params.category = category;
      if (search.trim())        params.search   = search.trim();
      const res = await getProducts(params);
      setProducts(res.data);
    } catch {
      setError('Impossible de charger les produits.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (e, productId) => {
    e.stopPropagation();
    try {
      await addToCart(productId, 1);
      setAdded(prev => ({ ...prev, [productId]: true }));
      setTimeout(() => setAdded(prev => ({ ...prev, [productId]: false })), 1500);
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors de l\'ajout');
    }
  };

  return (
    <div style={styles.page}>
      {/* Filtres */}
      <div style={styles.filters}>
        <input
          style={styles.search}
          type="text"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={styles.categories}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              style={{ ...styles.catBtn, ...(category === cat ? styles.catBtnActive : {}) }}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && <p style={styles.info}>Chargement…</p>}
      {error   && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        {products.map(product => (
          <div
            key={product._id}
            style={styles.card}
            onClick={() => navigate(`/products/${product._id}`)}
          >
            <div style={styles.imgWrap}>
              <img
                src={product.imageUrl || 'https://via.placeholder.com/300x200'}
                alt={product.name}
                style={styles.img}
              />
              {product.featured && <span style={styles.badge}>Coup de cœur</span>}
            </div>
            <div style={styles.cardBody}>
              <p style={styles.brand}>{product.brand || product.category}</p>
              <h3 style={styles.name}>{product.name}</h3>
              <p style={styles.desc}>{product.description?.substring(0, 80)}…</p>
              <div style={styles.footer}>
                <span style={styles.price}>{product.price.toFixed(2)} €</span>
                <button
                  style={{
                    ...styles.btn,
                    ...(product.stock === 0 ? styles.btnDisabled : {}),
                    ...(added[product._id]  ? styles.btnAdded    : {}),
                  }}
                  onClick={e => handleAddToCart(e, product._id)}
                  disabled={product.stock === 0}
                >
                  {product.stock === 0
                    ? 'Épuisé'
                    : added[product._id]
                    ? '✓ Ajouté'
                    : '+ Panier'}
                </button>
              </div>
              <p style={styles.stock}>
                {product.stock > 0
                  ? `${product.stock} en stock`
                  : 'Rupture de stock'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {!loading && products.length === 0 && (
        <p style={styles.info}>Aucun produit trouvé.</p>
      )}
    </div>
  );
}

const styles = {
  page:        { maxWidth: 1200, margin: '0 auto', padding: '24px 16px' },
  filters:     { display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28, alignItems: 'center' },
  search:      { flex: 1, minWidth: 200, padding: '10px 14px', fontSize: 15, borderRadius: 8, border: '1px solid #ddd' },
  categories:  { display: 'flex', gap: 8 },
  catBtn:      { padding: '8px 16px', borderRadius: 20, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: 14 },
  catBtnActive:{ background: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  grid:        { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 },
  card:        { background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', cursor: 'pointer', transition: 'box-shadow .2s' },
  imgWrap:     { position: 'relative' },
  img:         { width: '100%', height: 180, objectFit: 'cover', display: 'block' },
  badge:       { position: 'absolute', top: 10, left: 10, background: '#f59e0b', color: '#fff', fontSize: 11, padding: '3px 8px', borderRadius: 20 },
  cardBody:    { padding: '14px 16px' },
  brand:       { fontSize: 12, color: '#6b7280', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '.05em' },
  name:        { fontSize: 16, fontWeight: 600, margin: '0 0 6px', color: '#111' },
  desc:        { fontSize: 13, color: '#6b7280', margin: '0 0 14px', lineHeight: 1.5 },
  footer:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price:       { fontSize: 20, fontWeight: 700, color: '#2563eb' },
  btn:         { padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  btnDisabled: { background: '#d1d5db', cursor: 'not-allowed' },
  btnAdded:    { background: '#16a34a' },
  stock:       { fontSize: 12, color: '#9ca3af', margin: '8px 0 0' },
  info:        { textAlign: 'center', color: '#6b7280', marginTop: 40 },
  error:       { textAlign: 'center', color: '#dc2626', marginTop: 40 },
};
