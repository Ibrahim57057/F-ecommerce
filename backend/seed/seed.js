import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDB } from '../config/db.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import Review from '../models/reviewModel.js';
import Order from '../models/orderModel.js';
import { products as catalog } from '../../src/data/productData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Seeds the catalog from the shared frontend data file
 * (src/data/productData.js — single source of truth) and creates
 * demo users. Safe to re-run: products are upserted by their slug id.
 */
const seed = async () => {
  try {
    await connectDB();

    // ---------- products ----------
    const ops = catalog.map((p) => ({
      updateOne: {
        filter: { id: p.id },
        update: {
          $set: {
            ...p,
            images: p.images.map((key) => `/products/${key}.webp`),
          },
        },
        upsert: true,
      },
    }));
    const result = await Product.bulkWrite(ops);
    console.log(
      `Products seeded → ${result.upsertedCount} inserted, ${result.modifiedCount} updated (${catalog.length} total)`,
    );

    // ---------- users ----------
    const adminEmail = 'admin@furniro.com';
    const customerEmail = 'customer@furniro.com';

    const upsertUser = async (data) => {
      const existing = await User.findOne({ email: data.email }).select('+password');
      if (existing) {
        // keep role + verification in sync, don't touch the password
        existing.role = data.role;
        existing.emailVerified = true;
        if (!existing.phone && data.phone) existing.phone = data.phone;
        await existing.save({ validateModifiedOnly: true });
        return existing;
      }
      return User.create({ ...data, emailVerified: true });
    };

    const admin = await upsertUser({
      name: 'Furniro Admin',
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin1234',
      role: 'admin',
      phone: process.env.SEED_ADMIN_PHONE || '+1 (305) 555-0142',
    });

    const customer = await upsertUser({
      name: 'Jane Doe',
      email: customerEmail,
      password: process.env.SEED_CUSTOMER_PASSWORD || 'Customer123',
      role: 'customer',
      phone: process.env.SEED_CUSTOMER_PHONE || '+1 (786) 555-0199',
    });

    console.log(`Users ready → admin: ${admin.email} | customer: ${customer.email}`);

    // ---------- sample reviews (idempotent-ish) ----------
    const sampleReviews = [
      { rating: 5, review: 'Exceeded expectations — the quality is incredible for the price. Would buy again.' },
      { rating: 4, review: 'Great piece, fast delivery and easy assembly. Highly recommend.' },
      { rating: 5, review: 'Beautiful in person. The finish is even better than the photos.' },
    ];
    const featured = await Product.find({ id: { $in: ['asgaard-sofa', 'cloud-sofa', 'syltherine'] } });
    for (const product of featured) {
      const exists = await Review.findOne({ product: product._id, user: customer._id });
      if (!exists) {
        await Review.create({ ...sampleReviews[0], product: product._id, user: customer._id });
      }
    }
    console.log('Sample reviews added for featured products');

    // ---------- demo order for the customer ----------
    const existingOrder = await Order.findOne({ user: customer._id });
    if (!existingOrder) {
      const sofa = await Product.findOne({ id: 'asgaard-sofa' });
      const lamp = await Product.findOne({ id: 'stockholm-lamp' });
      if (sofa && lamp) {
        await Order.create({
          user: customer._id,
          items: [
            { product: sofa._id, name: sofa.name, image: sofa.images[0], price: sofa.price, qty: 1 },
            { product: lamp._id, name: lamp.name, image: lamp.images[0], price: lamp.price, qty: 2 },
          ],
          shipping: {
            fullName: 'Jane Doe',
            email: customerEmail,
            phone: customer.phone || '+1 (786) 555-0199',
            address: '400 University Drive Suite 200',
            city: 'Coral Gables',
            zip: '33134',
            country: 'United States',
          },
          paymentMethod: 'Credit Card',
          total: sofa.price + lamp.price * 2,
          status: 'processing',
        });
        console.log('Demo order created for customer');
      }
    }

    console.log('Seed complete ✔');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
