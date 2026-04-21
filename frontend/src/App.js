// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar              from './components/Navbar';
import ProductList         from './components/ProductList';
import Cart                from './components/Cart';
import LoginPage           from './pages/LoginPage';
import RegisterPage        from './pages/RegisterPage';
import CheckoutPage        from './pages/CheckoutPage';
import OrdersPage          from './pages/OrdersPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';

function AppContent() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"                          element={<ProductList />} />
        <Route path="/cart"                      element={<Cart />} />
        <Route path="/login"                     element={<LoginPage />} />
        <Route path="/register"                  element={<RegisterPage />} />
        <Route path="/checkout"                  element={<CheckoutPage />} />
        <Route path="/orders"                    element={<OrdersPage />} />
        <Route path="/order-confirmation/:id"   element={<OrderConfirmationPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
