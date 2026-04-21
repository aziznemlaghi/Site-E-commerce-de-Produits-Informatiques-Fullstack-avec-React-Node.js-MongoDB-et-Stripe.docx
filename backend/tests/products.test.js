// tests/products.test.js
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Product from '../src/models/Product.js';
import User from '../src/models/User.js';
import jwt from 'jsonwebtoken';

let adminToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/ecommerce_test');

  const admin = await User.create({
    name: 'Admin',
    email: `admin_${Date.now()}@test.com`,
    password: 'admin123',
    role: 'admin',
  });
  adminToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET || 'test_secret');

  await Product.insertMany([
    { name: 'PC Portable Test', price: 899, category: 'PC', stock: 5 },
    { name: 'Tablette Test',    price: 499, category: 'Tablette', stock: 3 },
  ]);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('GET /api/products', () => {
  it('retourne tous les produits', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('filtre par catégorie', async () => {
    const res = await request(app).get('/api/products?category=PC');
    expect(res.statusCode).toBe(200);
    expect(res.body.every(p => p.category === 'PC')).toBe(true);
  });
});

describe('POST /api/products (admin)', () => {
  it('crée un produit (admin)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Nouveau PC', price: 1200, category: 'PC', stock: 2 });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('Nouveau PC');
  });

  it('refuse sans token', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Hack', price: 1, category: 'PC' });
    expect(res.statusCode).toBe(401);
  });
});
