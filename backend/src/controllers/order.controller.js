import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { createPaymentIntent, constructWebhookEvent } from '../services/stripe.service.js';

export const checkout = async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    // Récupérer le panier peuplé
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Panier vide' });
    }

    // Vérifier stocks et calculer total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;
      if (!product) continue;
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Stock insuffisant pour : ${product.name}` });
      }
      totalAmount += product.price * item.quantity;
      orderItems.push({
        product:         product._id,
        quantity:        item.quantity,
        priceAtPurchase: product.price,
        name:            product.name,
      });
    }

    // Créer l'intention de paiement Stripe
    const paymentIntent = await createPaymentIntent(totalAmount, 'eur', {
      userId: req.user.id.toString(),
    });

    // Créer la commande en statut pending
    const order = await Order.create({
      user:                  req.user.id,
      items:                 orderItems,
      totalAmount,
      stripePaymentIntentId: paymentIntent.id,
      shippingAddress,
    });

    res.json({ clientSecret: paymentIntent.client_secret, orderId: order._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name imageUrl')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id })
      .populate('items.product');
    if (!order) return res.status(404).json({ error: 'Commande non trouvée' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Webhook Stripe ───────────────────────────────────────────────────────────
export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = constructWebhookEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature invalide :', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;

    // Mettre la commande à "paid"
    const order = await Order.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntent.id },
      { status: 'paid' },
      { new: true }
    );

    if (order) {
      // Décrémenter les stocks
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }
      // Vider le panier
      await Cart.findOneAndDelete({ user: order.user });
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    await Order.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntent.id },
      { status: 'cancelled' }
    );
  }

  res.json({ received: true });
};
