import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ['contact', 'newsletter'],
      default: 'contact',
      index: true,
    },
    name: { type: String, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    subject: { type: String, trim: true, maxlength: 140, default: '' },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model('ContactMessage', contactMessageSchema);
