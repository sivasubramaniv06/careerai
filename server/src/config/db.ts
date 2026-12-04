import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(uri?: string): Promise<typeof mongoose> {
  const targetUri = uri || env.MONGODB_URI;
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(targetUri);
  return conn;
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
