import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    // slug-style id used by the frontend routes (/product/:id)
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Chairs', 'Sofas', 'Tables', 'Lighting', 'Decor', 'Bedroom'],
      index: true,
    },
    desc: { type: String, default: '' },
    description: { type: String, default: '' },
    details: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0, default: null },
    badge: { type: String, enum: ['new', 'discount', null], default: null },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: '' },
    tags: { type: String, default: '' },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    images: [{ type: String }],
    // spec tables for the compare page (grouped key/value sections)
    specs: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

/* ---------- virtuals ---------- */

// drop products flagged inactive from normal queries
productSchema.pre(/^find/, function () {
  if (this.getQuery().active === undefined) {
    this.where({ active: { $ne: false } });
  }
});

productSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'product',
  localField: '_id',
});

export default mongoose.model('Product', productSchema);
