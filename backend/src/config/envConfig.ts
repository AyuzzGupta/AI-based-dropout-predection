import dotenv from 'dotenv';
import path from 'path';

// Load .env from root directory (one level up from backend)
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

// Also fallback to loading from current directory if needed
dotenv.config();

export const envConfig = {
  PORT: process.env.PORT || '5001',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dropout_db',
  JWT_SECRET: process.env.JWT_SECRET || 'supersecretkey123!',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
};
