import mongoose, { Schema, Document } from 'mongoose';

export interface ICompany extends Document {
  slug: string;
  name: string;
  industry: string;
  website: string;
  businessCategory: 'service' | 'product' | 'consulting';
  mainHiringRoles: string[];
  requiredTechnicalSkills: string[];
  preferredExperience: string;
  eligibilityRequirements: {
    summary: string;
    provenance: 'verified' | 'historical' | 'estimated';
  };
  recruitmentStages: {
    stages: string[];
    provenance: 'verified' | 'historical' | 'estimated';
  };
  technicalInterviewTopics: string[];
  codingAssessmentInfo: string;
  hrInterviewPrep: string;
  locations: string[];
  salaryInfo: {
    fresherRangeLPA: string;
    experiencedRangeLPA: string;
    provenance: 'verified' | 'historical' | 'estimated';
    note: string;
  };
  historicalHiringInfo: string;
  sourceLinks: { label: string; url: string }[];
  lastUpdated: Date;
  isActive: boolean;
}

const companySchema = new Schema<ICompany>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    industry: { type: String, required: true },
    website: { type: String, required: true },
    businessCategory: { type: String, enum: ['service', 'product', 'consulting'], required: true, index: true },
    mainHiringRoles: { type: [String], default: [] },
    requiredTechnicalSkills: { type: [String], default: [] },
    preferredExperience: { type: String, default: 'Freshers & Experienced' },
    eligibilityRequirements: {
      summary: { type: String, default: 'Check official career portal for current batch eligibility.' },
      provenance: { type: String, enum: ['verified', 'historical', 'estimated'], default: 'historical' },
    },
    recruitmentStages: {
      stages: { type: [String], default: ['Online Assessment', 'Technical Interview', 'HR Interview'] },
      provenance: { type: String, enum: ['verified', 'historical', 'estimated'], default: 'historical' },
    },
    technicalInterviewTopics: { type: [String], default: [] },
    codingAssessmentInfo: { type: String, default: '' },
    hrInterviewPrep: { type: String, default: '' },
    locations: { type: [String], default: [] },
    salaryInfo: {
      fresherRangeLPA: { type: String, default: 'Refer to official offer / public benchmarks' },
      experiencedRangeLPA: { type: String, default: 'Varies by role and band' },
      provenance: { type: String, enum: ['verified', 'historical', 'estimated'], default: 'estimated' },
      note: { type: String, default: 'Estimated from public Indian IT employment datasets.' },
    },
    historicalHiringInfo: { type: String, default: '' },
    sourceLinks: {
      type: [{ label: String, url: String }],
      default: [],
    },
    lastUpdated: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'companies' }
);

export const Company = mongoose.model<ICompany>('Company', companySchema);
