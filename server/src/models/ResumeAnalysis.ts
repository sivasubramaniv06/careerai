import mongoose, { Schema, Document } from 'mongoose';

export interface IResumeAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  targetRoleSlug: string;
  jobDescriptionText?: string;
  atsScore: number;
  formattingScore: number;
  keywordScore: number;
  relevanceScore: number;
  missingSections: string[];
  spellingGrammarIssues: string[];
  matchingSkills: string[];
  missingSkills: string[];
  missingKeywords: string[];
  improvements: string[];
  isDemoMode: boolean;
  createdAt: Date;
}

const resumeAnalysisSchema = new Schema<IResumeAnalysis>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true, index: true },
    targetRoleSlug: { type: String, required: true },
    jobDescriptionText: { type: String },
    atsScore: { type: Number, required: true },
    formattingScore: { type: Number, required: true },
    keywordScore: { type: Number, required: true },
    relevanceScore: { type: Number, required: true },
    missingSections: { type: [String], default: [] },
    spellingGrammarIssues: { type: [String], default: [] },
    matchingSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'resumeAnalyses' }
);

export const ResumeAnalysis = mongoose.model<IResumeAnalysis>('ResumeAnalysis', resumeAnalysisSchema);
