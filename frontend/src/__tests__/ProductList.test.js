// src/__tests__/ProductList.test.js
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProductList from '../components/ProductList';
import * as api from '../api';

// Mocks
jest.mock('../api');
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));
jest.mock('../context/CartContext', () => ({
  useCart: () => ({ addToCart: jest.fn().mockResolvedValue() }),
}));

const mockProducts = [
  { _id: '1', name: 'PC Gamer Pro', price: 1499.99, category: 'PC', stock: 5, description: 'Un PC puissant pour les gamers exigeants', brand: 'Custom', featured: true, imageUrl: '' },
  { _id: '2', name: 'iPad Pro',     price: 1099.00, category: 'Tablette', stock: 0, description: 'La tablette la plus avancée', brand: 'Apple', featured: false, imageUrl: '' },
];

beforeEach(() => {
  api.getProducts.mockResolvedValue({ data: mockProducts });
});

describe('ProductList', () => {
  test('affiche la liste des produits', async () => {
    render(<ProductList />);
    await waitFor(() => {
      expect(screen.getByText('PC Gamer Pro')).toBeInTheDocument();
      expect(screen.getByText('iPad Pro')).toBeInTheDocument();
    });
  });

  test('affiche le prix correctement', async () => {
    render(<ProductList />);
    await waitFor(() => {
      expect(screen.getByText('1 499.99 €')).toBeInTheDocument() ||
      expect(screen.getByText('1499.99 €')).toBeInTheDocument();
    });
  });

  test('affiche "Épuisé" pour un produit hors stock', async () => {
    render(<ProductList />);
    await waitFor(() => {
      expect(screen.getByText('Épuisé')).toBeInTheDocument();
    });
  });

  test('affiche le badge "Coup de cœur" pour les produits featured', async () => {
    render(<ProductList />);
    await waitFor(() => {
      expect(screen.getByText('Coup de cœur')).toBeInTheDocument();
    });
  });

  test('filtre par catégorie au clic', async () => {
    render(<ProductList />);
    await waitFor(() => screen.getByText('PC'));
    
    fireEvent.click(screen.getByText('PC'));
    expect(api.getProducts).toHaveBeenCalledWith(expect.objectContaining({ category: 'PC' }));
  });

  test('affiche un message si aucun produit', async () => {
    api.getProducts.mockResolvedValue({ data: [] });
    render(<ProductList />);
    await waitFor(() => {
      expect(screen.getByText('Aucun produit trouvé.')).toBeInTheDocument();
    });
  });
});
