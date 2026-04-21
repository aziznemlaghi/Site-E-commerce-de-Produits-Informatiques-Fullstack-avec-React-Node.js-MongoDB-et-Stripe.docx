import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price:       { type: Number, required: true, min: 0 },
    category:    { type: String, enum: ['PC', 'Tablette', 'Fourniture'], required: true },
    stock:       { type: Number, default: 0, min: 0 },
    imageUrl:    { type: String, default: '' },
    brand:       { type: String, default: '' },
    featured:    { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index texte pour la recherche
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

export default mongoose.model('Product', productSchema);
