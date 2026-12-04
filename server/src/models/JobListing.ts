import mongoose, { Schema, Document } from 'mongoose';

export interface IJobListing extends Document {
  companySlug: string;
  companyName: string;
  title: string;
  domainSlug: string;
  roleSlug: string;
  location: string;
  experienceLevel: 'fresher' | '0-1' | '1-3' | '3-5' | 'experienced';
  salaryMinLPA: number;
  salaryMaxLPA: number;
  requiredSkills: string[];
  description: string;
  applyUrl: string;
  source: string;
  isSampleListing: boolean;
  isActive: boolean;
  postedAt: Date;
  expiresAt?: Date;
}

const jobListingSchema = new Schema<IJobListing>(
  {
    companySlug: { type: String, required: true, index: true },
    companyName: { type: String, required: true },
    title: { type: String, required: true },
    domainSlug: { type: String, required: true, index: true },
    roleSlug: { type: String, required: true, index: true },
    location: { type: String, required: true, index: true },
    experienceLevel: {
      type: String,
      enum: ['fresher', '0-1', '1-3', '3-5', 'experienced'],
      default: 'fresher',
      index: true,
    },
    salaryMinLPA: { type: Number, required: true },
    salaryMaxLPA: { type: Number, required: true },
    requiredSkills: { type: [String], default: [] },
    description: { type: String, required: true },
    applyUrl: { type: String, required: true },
    source: { type: String, default: 'Official Career Portal Reference' },
    isSampleListing: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    postedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date },
  },
  { timestamps: true, collection: 'jobListings' }
);

export const JobListing = mongoose.model<IJobListing>('JobListing', jobListingSchema);
