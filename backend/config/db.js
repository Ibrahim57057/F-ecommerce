import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined — copy .env.example to .env and add your MongoDB connection string');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    // these options are defaults in Mongoose 8 but kept explicit for clarity
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
};
