import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product:         { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity:        { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true },
  name:            { type: String, required: true }, // snapshot du nom au moment de l'achat
});

const orderSchema = new mongoose.Schema(
  {
    user:                   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items:                  [orderItemSchema],
    totalAmount:            { type: Number, required: true },
    stripePaymentIntentId:  { type: String },
    status: {
      type: String,
      enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    shippingAddress: {
      street:  String,
      city:    String,
      zip:     String,
      country: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
