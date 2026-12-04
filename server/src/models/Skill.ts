import mongoose, { Schema, Document } from 'mongoose';

export interface ISkill extends Document {
  name: string;
  slug: string;
  category: string;
  description: string;
}

const skillSchema = new Schema<ISkill>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    description: { type: String, default: '' },
  },
  { timestamps: true, collection: 'skills' }
);

export const Skill = mongoose.model<ISkill>('Skill', skillSchema);
