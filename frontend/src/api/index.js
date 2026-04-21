// src/api/index.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

// Intercepteur : injecter le token JWT automatiquement
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Intercepteur : gérer les 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const register = (data) => api.post('/auth/register', data);
export const login    = (data) => api.post('/auth/login', data);
export const getMe    = ()     => api.get('/auth/me');

// ─── Produits ────────────────────────────────────────────────────────────────
export const getProducts  = (params) => api.get('/products', { params });
export const getProduct   = (id)     => api.get(`/products/${id}`);

// ─── Panier ──────────────────────────────────────────────────────────────────
export const getCart        = ()                       => api.get('/cart');
export const addToCart      = (productId, quantity)    => api.post('/cart', { productId, quantity });
export const updateCartItem = (productId, quantity)    => api.put(`/cart/${productId}`, { quantity });
export const removeFromCart = (productId)              => api.delete(`/cart/${productId}`);
export const clearCart      = ()                       => api.delete('/cart');

// ─── Commandes ───────────────────────────────────────────────────────────────
export const checkout    = (data) => api.post('/orders/checkout', data);
export const getMyOrders = ()     => api.get('/orders/my-orders');
export const getOrder    = (id)   => api.get(`/orders/${id}`);

export default api;
