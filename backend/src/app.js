import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

import productRoutes from './routes/product.routes.js';
import cartRoutes    from './routes/cart.routes.js';
import orderRoutes   from './routes/order.routes.js';
import authRoutes    from './routes/auth.routes.js';

const app = express();

// ─── Rate limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Trop de requêtes, réessayez plus tard.' }
});

// ─── Webhook Stripe : body brut AVANT express.json() ─────────────────────────
app.use('/api/orders/webhook', express.raw({ type: 'application/json' }));

// ─── Middlewares globaux ──────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use('/api/', limiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart',     cartRoutes);
app.use('/api/orders',   orderRoutes);

// ─── Santé ───────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// ─── Gestion d'erreur globale ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Erreur interne' });
});

export default app;
