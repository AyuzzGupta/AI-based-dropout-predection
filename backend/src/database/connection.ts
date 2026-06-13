import mongoose from 'mongoose';
import { envConfig } from '../config/envConfig.ts';

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(envConfig.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error}`);
    process.exit(1);
  }
};
