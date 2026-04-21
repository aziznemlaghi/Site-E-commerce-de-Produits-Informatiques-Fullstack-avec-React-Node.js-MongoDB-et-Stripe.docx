import Stripe from 'stripe';
import dotenv from 'dotenv';
dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (amount, currency = 'eur', metadata = {}) => {
  return await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // en centimes
    currency,
    automatic_payment_methods: { enabled: true },
    metadata,
  });
};

export const constructWebhookEvent = (payload, sig, secret) => {
  return stripe.webhooks.constructEvent(payload, sig, secret);
};

export default stripe;
