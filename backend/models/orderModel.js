import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    // snapshot taken at purchase time — prices may change later
    name: String,
    image: String,
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, max: 99 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Order must belong to a user'],
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'An order must contain at least one item',
      },
    },
    shipping: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      zip: { type: String, default: '' },
      country: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'Credit Card', 'PayPal', 'Cash on Delivery', 'Flutterwave'],
      required: true,
    },
    // online payment state — 'unpaid' until Flutterwave verifies the charge
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
    },
    currency: { type: String, default: 'USD' },
    txRef: { type: String, index: true }, // our reference sent to Flutterwave
    flwTransactionId: Number, // Flutterwave's id once verified
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

export default mongoose.model('Order', orderSchema);
