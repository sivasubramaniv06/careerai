import mongoose, { Schema, Document } from 'mongoose';

export interface IDomain extends Document {
  slug: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
}

const domainSchema = new Schema<IDomain>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'Code2' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'domains' }
);

export const Domain = mongoose.model<IDomain>('Domain', domainSchema);
