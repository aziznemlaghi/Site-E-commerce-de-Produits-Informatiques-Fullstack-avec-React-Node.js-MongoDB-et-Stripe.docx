// backend/src/scripts/seed.js
// Lancer avec : node src/scripts/seed.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/Product.js';
import User from '../models/User.js';

dotenv.config({ path: '../../.env' });

const products = [
  {
    name: 'PC Gamer RTX 4070',
    description: 'PC gaming haute performance, processeur Intel i7-13700K, 32 Go RAM DDR5, SSD NVMe 1 To.',
    price: 1499.99,
    category: 'PC',
    stock: 5,
    brand: 'Custom Build',
    imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c228abd22a?w=600',
    featured: true,
  },
  {
    name: 'PC Portable Dell XPS 15',
    description: 'Ultrabook 15 pouces OLED, Core i9, 64 Go RAM, 2 To SSD.',
    price: 2199.00,
    category: 'PC',
    stock: 8,
    brand: 'Dell',
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
  },
  {
    name: 'iPad Pro 12.9"',
    description: 'Tablette Apple M2, écran Liquid Retina XDR, 256 Go Wi-Fi.',
    price: 1099.00,
    category: 'Tablette',
    stock: 12,
    brand: 'Apple',
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
    featured: true,
  },
  {
    name: 'Samsung Galaxy Tab S9',
    description: 'Tablette Android 13.6", Snapdragon 8 Gen 2, 256 Go.',
    price: 799.00,
    category: 'Tablette',
    stock: 15,
    brand: 'Samsung',
    imageUrl: 'https://images.unsplash.com/photo-1632571401005-458e9d244591?w=600',
  },
  {
    name: 'Clavier mécanique Keychron K2',
    description: 'Clavier compact 75%, switches Brown, rétroéclairage RGB.',
    price: 89.99,
    category: 'Fourniture',
    stock: 30,
    brand: 'Keychron',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',
  },
  {
    name: 'Souris Logitech MX Master 3S',
    description: 'Souris sans fil ergonomique, capteur 8000 DPI, autonomie 70 jours.',
    price: 109.99,
    category: 'Fourniture',
    stock: 25,
    brand: 'Logitech',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600',
  },
  {
    name: 'Écran LG UltraWide 34"',
    description: 'Moniteur 34" 21:9, résolution WQHD, dalle IPS, 144Hz.',
    price: 549.00,
    category: 'Fourniture',
    stock: 10,
    brand: 'LG',
    imageUrl: 'https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=600',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`✅ ${products.length} produits insérés`);

    // Créer un admin de démo
    await User.deleteMany({ email: 'admin@demo.com' });
    await User.create({
      name: 'Admin Demo',
      email: 'admin@demo.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('✅ Utilisateur admin créé (admin@demo.com / admin123)');

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur seed :', err.message);
    process.exit(1);
  }
}

seed();
