import mongoose, { Schema, Document } from 'mongoose';

export interface ISalaryEstimateItem {
  experienceLevel: 'Fresher (0-1 yr)' | 'Mid-Level (1-3 yrs)' | 'Senior (3-5+ yrs)';
  location: string;
  minLPA: number;
  maxLPA: number;
  medianLPA: number;
  sourceNote: string;
}

export interface IRoadmapStage {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  topics: string[];
  estimatedWeeks: number;
}

export interface IJobRole extends Document {
  domainSlug: string;
  slug: string;
  title: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  educationalRequirements: string[];
  programmingLanguages: string[];
  interviewTopics: string[];
  aptitudeRequirements: string;
  codingRequirements: string;
  frequentlyAssessedConcepts: string[];
  recruitmentStages: string[];
  certifications: string[];
  relatedCompanySlugs: string[];
  salaryEstimates: ISalaryEstimateItem[];
  roadmap: IRoadmapStage[];
  isActive: boolean;
}

const jobRoleSchema = new Schema<IJobRole>(
  {
    domainSlug: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    preferredSkills: { type: [String], default: [] },
    educationalRequirements: { type: [String], default: ['B.Tech / B.E. / MCA / B.Sc CS'] },
    programmingLanguages: { type: [String], default: [] },
    interviewTopics: { type: [String], default: [] },
    aptitudeRequirements: { type: String, default: 'Quantitative, Logical Reasoning & Verbal Ability' },
    codingRequirements: { type: String, default: 'DSA & problem solving in any primary language' },
    frequentlyAssessedConcepts: { type: [String], default: [] },
    recruitmentStages: { type: [String], default: ['Online Assessment', 'Technical Interview', 'HR Interview'] },
    certifications: { type: [String], default: [] },
    relatedCompanySlugs: { type: [String], default: [] },
    salaryEstimates: {
      type: [
        {
          experienceLevel: { type: String, required: true },
          location: { type: String, required: true },
          minLPA: { type: Number, required: true },
          maxLPA: { type: Number, required: true },
          medianLPA: { type: Number, required: true },
          sourceNote: { type: String, default: 'Estimated from public Indian IT salary benchmarks' },
        },
      ],
      default: [],
    },
    roadmap: {
      type: [
        {
          level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
          topics: { type: [String], default: [] },
          estimatedWeeks: { type: Number, default: 4 },
        },
      ],
      default: [],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'jobRoles' }
);

export const JobRole = mongoose.model<IJobRole>('JobRole', jobRoleSchema);
