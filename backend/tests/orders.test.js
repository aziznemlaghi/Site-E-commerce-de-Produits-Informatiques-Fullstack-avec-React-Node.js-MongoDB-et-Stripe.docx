// tests/orders.test.js
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import * as stripeService from '../src/services/stripe.service.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';
import Cart from '../src/models/Cart.js';
import jwt from 'jsonwebtoken';

jest.mock('../src/services/stripe.service.js');

let token;
let userId;
let productId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/ecommerce_test');

  // Créer un utilisateur de test
  const user = await User.create({
    name: 'Test User',
    email: `test_${Date.now()}@test.com`,
    password: 'password123',
  });
  userId = user._id;
  token = jwt.sign({ id: userId }, process.env.JWT_SECRET || 'test_secret');

  // Créer un produit de test
  const product = await Product.create({
    name: 'PC Test',
    price: 999,
    category: 'PC',
    stock: 10,
  });
  productId = product._id;

  // Ajouter au panier
  await Cart.create({
    user: userId,
    items: [{ product: productId, quantity: 1 }],
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('POST /api/orders/checkout', () => {
  it('crée une commande et un paymentIntent', async () => {
    stripeService.createPaymentIntent.mockResolvedValue({
      client_secret: 'pi_test_secret',
      id: 'pi_test_123',
    });

    const res = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({ shippingAddress: { street: '1 rue test', city: 'Paris', zip: '75001', country: 'FR' } });

    expect(res.statusCode).toBe(200);
    expect(res.body.clientSecret).toBe('pi_test_secret');
    expect(res.body.orderId).toBeDefined();
  });

  it('retourne 401 sans token', async () => {
    const res = await request(app).post('/api/orders/checkout').send({});
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /api/orders/my-orders', () => {
  it('retourne les commandes de l\'utilisateur', async () => {
    const res = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
