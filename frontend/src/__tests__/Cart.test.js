// src/__tests__/Cart.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Cart from '../components/Cart';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Test User', email: 'test@test.com' } }),
}));

const mockCartItems = [
  {
    product: { _id: 'p1', name: 'PC Gamer', price: 1499.99, category: 'PC', imageUrl: '' },
    quantity: 2,
  },
  {
    product: { _id: 'p2', name: 'Clavier Mécanique', price: 89.99, category: 'Fourniture', imageUrl: '' },
    quantity: 1,
  },
];

const mockFetchCart = jest.fn();
const mockUpdateItem = jest.fn().mockResolvedValue();
const mockRemoveItem = jest.fn().mockResolvedValue();

jest.mock('../context/CartContext', () => ({
  useCart: () => ({
    cart:       { items: mockCartItems },
    loading:    false,
    total:      1499.99 * 2 + 89.99,
    fetchCart:  mockFetchCart,
    updateItem: mockUpdateItem,
    removeItem: mockRemoveItem,
  }),
}));

describe('Cart', () => {
  beforeEach(() => {
    mockFetchCart.mockResolvedValue();
  });

  test('affiche les articles du panier', () => {
    render(<Cart />);
    expect(screen.getByText('PC Gamer')).toBeInTheDocument();
    expect(screen.getByText('Clavier Mécanique')).toBeInTheDocument();
  });

  test('affiche le total correctement', () => {
    render(<Cart />);
    expect(screen.getByText(/3089\.97/)).toBeInTheDocument();
  });

  test('affiche le bon nombre d\'articles', () => {
    render(<Cart />);
    expect(screen.getByText(/2 articles/)).toBeInTheDocument();
  });

  test('le bouton Commander navigue vers /checkout', () => {
    render(<Cart />);
    fireEvent.click(screen.getByText(/Commander/));
    expect(mockNavigate).toHaveBeenCalledWith('/checkout');
  });
});
