import dotenv from 'dotenv';
import path from 'path';

// Load root .env
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config(); // fallback to local .env if present

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/careerai',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'careerai_dev_access_secret_key_change_in_production_2026',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'careerai_dev_refresh_secret_key_change_in_production_2026',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  AI_PROVIDER: (process.env.AI_PROVIDER || 'demo') as 'demo' | 'gemini' | 'openai' | 'groq',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  CODE_EXECUTION_PROVIDER: process.env.CODE_EXECUTION_PROVIDER || 'piston',
  PISTON_API_URL: process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston/execute',
  MAX_FILE_SIZE_MB: Number(process.env.MAX_FILE_SIZE_MB || 5),
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads'),
  RECORDING_RETENTION_DAYS: Number(process.env.RECORDING_RETENTION_DAYS || 30),
};
