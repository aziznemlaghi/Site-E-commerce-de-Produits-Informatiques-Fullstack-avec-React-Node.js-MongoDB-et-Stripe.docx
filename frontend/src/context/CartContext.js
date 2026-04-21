// src/context/CartContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  getCart as apiGetCart,
  addToCart as apiAddToCart,
  updateCartItem as apiUpdateCartItem,
  removeFromCart as apiRemoveFromCart,
  clearCart as apiClearCart,
} from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart,    setCart]    = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await apiGetCart();
      setCart(res.data || { items: [] });
    } catch (err) {
      console.error('fetchCart:', err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await apiAddToCart(productId, quantity);
    setCart(res.data);
  };

  const updateItem = async (productId, quantity) => {
    const res = await apiUpdateCartItem(productId, quantity);
    setCart(res.data);
  };

  const removeItem = async (productId) => {
    const res = await apiRemoveFromCart(productId);
    setCart(res.data);
  };

  const emptyCart = async () => {
    await apiClearCart();
    setCart({ items: [] });
  };

  const itemCount = cart.items?.reduce((n, i) => n + i.quantity, 0) ?? 0;
  const total     = cart.items?.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{
      cart, loading, itemCount, total,
      fetchCart, addToCart, updateItem, removeItem, emptyCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}
