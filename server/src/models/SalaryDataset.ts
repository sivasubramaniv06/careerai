import mongoose, { Schema, Document } from 'mongoose';

export interface ISalaryDataset extends Document {
  roleSlug: string;
  roleTitle: string;
  domainSlug: string;
  city: string;
  experienceLevel: 'fresher' | '0-1' | '1-3' | '3-5' | 'experienced';
  fixedMinLPA: number;
  fixedMaxLPA: number;
  variableMaxLPA: number;
  totalMedianLPA: number;
  sampleSize: number;
  source: string;
  confidenceLevel: 'high' | 'medium' | 'estimated';
  lastUpdated: Date;
  isSampleData: boolean;
}

const salaryDatasetSchema = new Schema<ISalaryDataset>(
  {
    roleSlug: { type: String, required: true, index: true },
    roleTitle: { type: String, required: true },
    domainSlug: { type: String, required: true, index: true },
    city: { type: String, required: true, index: true },
    experienceLevel: {
      type: String,
      enum: ['fresher', '0-1', '1-3', '3-5', 'experienced'],
      required: true,
      index: true,
    },
    fixedMinLPA: { type: Number, required: true },
    fixedMaxLPA: { type: Number, required: true },
    variableMaxLPA: { type: Number, default: 0 },
    totalMedianLPA: { type: Number, required: true },
    sampleSize: { type: Number, default: 100 },
    source: { type: String, required: true },
    confidenceLevel: { type: String, enum: ['high', 'medium', 'estimated'], default: 'estimated' },
    lastUpdated: { type: Date, default: Date.now },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'salaryDatasets' }
);

export const SalaryDataset = mongoose.model<ISalaryDataset>('SalaryDataset', salaryDatasetSchema);
