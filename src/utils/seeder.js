const crypto = require('crypto');
global.crypto = crypto;

/**
 * Database Seeder — populates the database with realistic sample data for 25 products and 10 orders.
 * Usage: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Order = require('../models/Order');

// ─── 25 Products Data ─────────────────────────────────────────────
const productsData = [
  // ─── Electronics ───
  {
    name: 'MacBook Pro 16-inch M3 Max',
    description: 'The ultimate pro laptop with the M3 Max chip. Features a stunning Liquid Retina XDR display, up to 22 hours of battery life, and advanced connectivity.',
    price: 3499,
    discountedPrice: 3299,
    category: 'Electronics',
    brand: 'Apple',
    stock: 15,
    sold: 120,
    ratings: 4.9,
    numOfReviews: 342,
    images: [{ url: 'https://via.placeholder.com/600x400?text=MacBook+Pro', public_id: 'sample_macbook' }],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Experience the power of Galaxy AI. Features a titanium frame, 200MP camera, and the Snapdragon 8 Gen 3 processor for unparalleled performance.',
    price: 1299,
    discountedPrice: 1199,
    category: 'Electronics',
    brand: 'Samsung',
    stock: 45,
    sold: 850,
    ratings: 4.8,
    numOfReviews: 512,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Galaxy+S24', public_id: 'sample_s24' }],
  },
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise cancellation headphones with exceptional sound quality, 30-hour battery life, and crystal-clear hands-free calling.',
    price: 399,
    discountedPrice: 349,
    category: 'Electronics',
    brand: 'Sony',
    stock: 80,
    sold: 1240,
    ratings: 4.7,
    numOfReviews: 890,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Sony+Headphones', public_id: 'sample_sony_headphones' }],
  },
  {
    name: 'Garmin Fenix 7X Pro Solar',
    description: 'Premium multisport GPS smartwatch with solar charging capabilities. Features advanced training metrics, built-in LED flashlight, and 28-day battery life.',
    price: 899,
    discountedPrice: 899,
    category: 'Electronics',
    brand: 'Garmin',
    stock: 25,
    sold: 210,
    ratings: 4.6,
    numOfReviews: 128,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Garmin+Watch', public_id: 'sample_garmin' }],
  },
  {
    name: 'Canon EOS R5 Mirrorless Camera',
    description: 'Professional grade full-frame mirrorless camera. Shoots 8K RAW video, features 45MP resolution, and incredible in-body image stabilization.',
    price: 3899,
    discountedPrice: 3799,
    category: 'Electronics',
    brand: 'Canon',
    stock: 8,
    sold: 45,
    ratings: 4.9,
    numOfReviews: 76,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Canon+R5', public_id: 'sample_canon_r5' }],
  },

  // ─── Clothing ───
  {
    name: 'The North Face Nuptse Down Jacket',
    description: 'Classic retro design insulated with 700-fill goose down. Extremely warm, packable, and features a durable water-repellent finish.',
    price: 280,
    discountedPrice: 240,
    category: 'Clothing',
    brand: 'The North Face',
    stock: 120,
    sold: 530,
    ratings: 4.8,
    numOfReviews: 412,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Nuptse+Jacket', public_id: 'sample_nuptse' }],
  },
  {
    name: "Levi's 501 Original Fit Jeans",
    description: 'The cultural icon that started it all. Features a straight fit, signature button fly, and durable 100% cotton denim construction.',
    price: 79,
    discountedPrice: 59,
    category: 'Clothing',
    brand: "Levi's",
    stock: 350,
    sold: 2100,
    ratings: 4.5,
    numOfReviews: 1250,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Levis+501', public_id: 'sample_levis' }],
  },
  {
    name: 'Carhartt Heavyweight Pocket T-Shirt',
    description: 'Rugged and durable heavyweight cotton t-shirt with a relaxed fit. Features a left-chest pocket with the classic Carhartt logo.',
    price: 25,
    discountedPrice: 20,
    category: 'Clothing',
    brand: 'Carhartt',
    stock: 500,
    sold: 4300,
    ratings: 4.7,
    numOfReviews: 3100,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Carhartt+Tee', public_id: 'sample_carhartt' }],
  },
  {
    name: 'Nike Air Force 1 07 Sneakers',
    description: 'The legend lives on in this modern take on the iconic AF1. Features crisp leather, bold colors, and the perfect amount of flash.',
    price: 115,
    discountedPrice: 115,
    category: 'Clothing',
    brand: 'Nike',
    stock: 210,
    sold: 8900,
    ratings: 4.8,
    numOfReviews: 5400,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Air+Force+1', public_id: 'sample_af1' }],
  },
  {
    name: 'Champion Reverse Weave Hoodie',
    description: 'The "King of Sweatshirts". Cut on the cross-grain to resist vertical shrinkage, featuring a double-layer hood and signature rib panels.',
    price: 65,
    discountedPrice: 50,
    category: 'Clothing',
    brand: 'Champion',
    stock: 180,
    sold: 1200,
    ratings: 4.6,
    numOfReviews: 890,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Champion+Hoodie', public_id: 'sample_champion' }],
  },

  // ─── Books ───
  {
    name: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    description: 'A must-read for any developer. Uncle Bob Martin explains the principles, patterns, and practices of writing clean, maintainable code.',
    price: 45,
    discountedPrice: 38,
    category: 'Books',
    brand: 'Prentice Hall',
    stock: 300,
    sold: 15000,
    ratings: 4.9,
    numOfReviews: 8200,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Clean+Code', public_id: 'sample_cleancode' }],
  },
  {
    name: 'Dune by Frank Herbert',
    description: 'The masterpiece of science fiction. Set on the desert planet Arrakis, it tells the story of the boy Paul Atreides, heir to a noble family.',
    price: 18,
    discountedPrice: 15,
    category: 'Books',
    brand: 'Ace Books',
    stock: 450,
    sold: 21000,
    ratings: 4.8,
    numOfReviews: 14500,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Dune+Book', public_id: 'sample_dune' }],
  },
  {
    name: 'Atomic Habits',
    description: 'An easy and proven way to build good habits and break bad ones. James Clear offers a framework for improving every day.',
    price: 24,
    discountedPrice: 16,
    category: 'Books',
    brand: 'Avery',
    stock: 600,
    sold: 35000,
    ratings: 4.9,
    numOfReviews: 28000,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Atomic+Habits', public_id: 'sample_atomic' }],
  },
  {
    name: 'A Brief History of Time',
    description: 'Stephen Hawking explains the universe. A landmark volume in science writing by one of the great minds of our time.',
    price: 18,
    discountedPrice: 14,
    category: 'Books',
    brand: 'Bantam',
    stock: 120,
    sold: 8500,
    ratings: 4.7,
    numOfReviews: 3200,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Brief+History', public_id: 'sample_hawking' }],
  },
  {
    name: 'Sapiens: A Brief History of Humankind',
    description: 'Yuval Noah Harari explores how biology and history have defined us and enhanced our understanding of what it means to be "human".',
    price: 25,
    discountedPrice: 18,
    category: 'Books',
    brand: 'Harper',
    stock: 350,
    sold: 28000,
    ratings: 4.8,
    numOfReviews: 19500,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Sapiens', public_id: 'sample_sapiens' }],
  },

  // ─── Food ───
  {
    name: 'Optimum Nutrition Gold Standard 100% Whey',
    description: 'The world\'s best-selling whey protein powder. Delivers 24g of high-quality protein per serving to support muscle building and recovery.',
    price: 75,
    discountedPrice: 65,
    category: 'Food',
    brand: 'Optimum Nutrition',
    stock: 250,
    sold: 18000,
    ratings: 4.8,
    numOfReviews: 25000,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Whey+Protein', public_id: 'sample_whey' }],
  },
  {
    name: 'California Olive Ranch Extra Virgin Olive Oil',
    description: 'Cold-pressed extra virgin olive oil made from 100% California-grown olives. Perfect for roasting, baking, or finishing dishes.',
    price: 22,
    discountedPrice: 22,
    category: 'Food',
    brand: 'California Olive Ranch',
    stock: 180,
    sold: 4200,
    ratings: 4.7,
    numOfReviews: 1800,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Olive+Oil', public_id: 'sample_oliveoil' }],
  },
  {
    name: 'Ito En Matcha Green Tea Powder',
    description: 'Premium culinary grade matcha green tea powder imported from Japan. Rich in antioxidants and perfect for lattes, baking, or traditional tea.',
    price: 28,
    discountedPrice: 24,
    category: 'Food',
    brand: 'Ito En',
    stock: 140,
    sold: 3100,
    ratings: 4.6,
    numOfReviews: 1250,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Matcha+Powder', public_id: 'sample_matcha' }],
  },
  {
    name: 'Blue Diamond Whole Natural Almonds',
    description: 'Premium quality whole natural almonds. A great source of protein and healthy fats. Perfect for healthy snacking or adding to salads.',
    price: 15,
    discountedPrice: 12,
    category: 'Food',
    brand: 'Blue Diamond',
    stock: 400,
    sold: 8500,
    ratings: 4.8,
    numOfReviews: 4100,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Almonds', public_id: 'sample_almonds' }],
  },
  {
    name: 'Lindt Excellence 85% Cocoa Dark Chocolate',
    description: 'Full-bodied dark chocolate featuring deep, intense cocoa flavor with hints of dried fruit. Crafted by Lindt Master Chocolatiers.',
    price: 4,
    discountedPrice: 3.5,
    category: 'Food',
    brand: 'Lindt',
    stock: 600,
    sold: 12000,
    ratings: 4.7,
    numOfReviews: 3800,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Dark+Chocolate', public_id: 'sample_lindt' }],
  },

  // ─── Sports ───
  {
    name: 'Manduka PRO Yoga Mat',
    description: 'An ultra-dense and spacious performance yoga mat that provides unmatched comfort, cushioning, and durability for serious practitioners.',
    price: 138,
    discountedPrice: 138,
    category: 'Sports',
    brand: 'Manduka',
    stock: 85,
    sold: 1400,
    ratings: 4.8,
    numOfReviews: 950,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Yoga+Mat', public_id: 'sample_manduka' }],
  },
  {
    name: 'Bowflex SelectTech 552 Adjustable Dumbbells',
    description: 'Space-saving adjustable dumbbells that replace 15 sets of weights. Adjusts from 5 to 52.5 lbs in 2.5 lb increments with a simple dial mechanism.',
    price: 429,
    discountedPrice: 399,
    category: 'Sports',
    brand: 'Bowflex',
    stock: 30,
    sold: 5200,
    ratings: 4.8,
    numOfReviews: 6100,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Dumbbells', public_id: 'sample_bowflex' }],
  },
  {
    name: 'Brooks Ghost 15 Running Shoes',
    description: 'Neutral running shoes featuring updated DNA LOFT v2 cushioning for a softer, lighter ride. Breathable engineered air mesh upper.',
    price: 140,
    discountedPrice: 110,
    category: 'Sports',
    brand: 'Brooks',
    stock: 160,
    sold: 3800,
    ratings: 4.7,
    numOfReviews: 2400,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Running+Shoes', public_id: 'sample_brooks' }],
  },
  {
    name: 'Kookaburra Kahuna Pro Cricket Bat',
    description: 'Hand-crafted from premium Grade 1 English Willow. Features a mid-blade profile ideal for all-around stroke play, famously used by Ricky Ponting.',
    price: 450,
    discountedPrice: 399,
    category: 'Sports',
    brand: 'Kookaburra',
    stock: 15,
    sold: 120,
    ratings: 4.9,
    numOfReviews: 45,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Cricket+Bat', public_id: 'sample_kookaburra' }],
  },
  {
    name: 'Giro Synthe MIPS Cycling Helmet',
    description: 'Aerodynamic, lightweight cycling helmet with advanced MIPS rotational impact protection and the Roc Loc Air fit system for superior cooling.',
    price: 250,
    discountedPrice: 199,
    category: 'Sports',
    brand: 'Giro',
    stock: 45,
    sold: 850,
    ratings: 4.6,
    numOfReviews: 320,
    images: [{ url: 'https://via.placeholder.com/600x400?text=Cycling+Helmet', public_id: 'sample_giro' }],
  },
];

// ─── Customer Data Pool for Orders ───
const customers = [
  { name: 'Alice Smith', email: 'alice@example.com', phone: '555-0100', address: { street: '123 Apple St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' } },
  { name: 'Bob Johnson', email: 'bob@example.com', phone: '555-0200', address: { street: '456 Banana Ave', city: 'Austin', state: 'TX', zipCode: '73301', country: 'USA' } },
  { name: 'Charlie Davis', email: 'charlie@example.com', phone: '555-0300', address: { street: '789 Cherry Blvd', city: 'Seattle', state: 'WA', zipCode: '98101', country: 'USA' } },
  { name: 'Diana Prince', email: 'diana@example.com', phone: '555-0400', address: { street: '321 Date Ln', city: 'Chicago', state: 'IL', zipCode: '60601', country: 'USA' } },
  { name: 'Evan Wright', email: 'evan@example.com', phone: '555-0500', address: { street: '654 Fig Ct', city: 'Miami', state: 'FL', zipCode: '33101', country: 'USA' } },
];

const seed = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');

    await Promise.all([
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);

    console.log('📦 Seeding 25 products...');
    const createdProducts = await Product.create(productsData);

    console.log('🛒 Seeding 10 orders...');
    const ordersData = [];
    const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    for (let i = 0; i < 10; i++) {
      // Pick random customer
      const customer = customers[Math.floor(Math.random() * customers.length)];
      
      // Pick 1 to 3 random products for the order
      const numItems = Math.floor(Math.random() * 3) + 1;
      const orderItems = [];
      let subtotal = 0;

      for (let j = 0; j < numItems; j++) {
        const product = createdProducts[Math.floor(Math.random() * createdProducts.length)];
        const quantity = Math.floor(Math.random() * 2) + 1; // 1 or 2 quantity
        const priceToUse = product.discountedPrice > 0 ? product.discountedPrice : product.price;

        // Prevent duplicate products in the same order
        if (!orderItems.find((item) => item.product.toString() === product._id.toString())) {
          orderItems.push({
            product: product._id,
            name: product.name,
            price: priceToUse,
            quantity: quantity,
            image: product.images[0].url,
          });
          subtotal += priceToUse * quantity;
        }
      }

      const shippingCost = subtotal >= 500 ? 0 : 50;
      const tax = Math.round(subtotal * 0.18 * 100) / 100;
      const totalAmount = subtotal + shippingCost + tax;
      const status = statuses[i % statuses.length]; // Distribute statuses evenly

      ordersData.push({
        items: orderItems,
        customerInfo: { name: customer.name, email: customer.email, phone: customer.phone },
        shippingAddress: customer.address,
        paymentMethod: ['card', 'upi', 'cod'][Math.floor(Math.random() * 3)],
        paymentStatus: status === 'Delivered' || status === 'Shipped' ? 'paid' : 'pending',
        orderStatus: status,
        subtotal,
        shippingCost,
        tax,
        totalAmount,
        deliveredAt: status === 'Delivered' ? new Date() : undefined,
        cancelledAt: status === 'Cancelled' ? new Date() : undefined,
      });
    }

    await Order.create(ordersData);

    console.log('✅ Database seeded successfully with 25 products and 10 orders!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seed();
