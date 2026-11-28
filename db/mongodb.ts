import mongoose from 'mongoose';

import { DB_URI, NODE_ENV } from '../config/env.ts';

if (!DB_URI) {
  throw new Error('DB_URI is not defined in the environment variables');
}

const uri: string = DB_URI;

const connectDB = async () => {
  await mongoose.connect(uri);
  console.log(`MongoDB connected in ${NODE_ENV}`);
};

export default connectDB;
