import mongoose, { Schema, Document } from 'mongoose';

export interface IPerformanceReport extends Document {
  userId: mongoose.Types.ObjectId;
  generatedAt: Date;
  scores: {
    aptitude: number;
    programming: number;
    technicalInterview: number;
    groupDiscussion: number;
    hrInterview: number;
    resume: number;
    overallReadiness: number;
  };
  detectedWeaknesses: string[];
  repeatedMistakes: string[];
  recommendations: string[];
  summary: string;
}

const performanceReportSchema = new Schema<IPerformanceReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    generatedAt: { type: Date, default: Date.now },
    scores: {
      aptitude: { type: Number, default: 0 },
      programming: { type: Number, default: 0 },
      technicalInterview: { type: Number, default: 0 },
      groupDiscussion: { type: Number, default: 0 },
      hrInterview: { type: Number, default: 0 },
      resume: { type: Number, default: 0 },
      overallReadiness: { type: Number, default: 0 },
    },
    detectedWeaknesses: { type: [String], default: [] },
    repeatedMistakes: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    summary: { type: String, default: '' },
  },
  { timestamps: true, collection: 'performanceReports' }
);

export const PerformanceReport = mongoose.model<IPerformanceReport>('PerformanceReport', performanceReportSchema);
