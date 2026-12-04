import mongoose, { Schema, Document } from 'mongoose';

export interface IAssessmentAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  assessmentId?: mongoose.Types.ObjectId;
  type: 'initial' | 'aptitude' | 'technical' | 'company_sim';
  title: string;
  answers: {
    questionId: mongoose.Types.ObjectId;
    selectedOptionIndex: number;
    isCorrect: boolean;
    topic: string;
    category: string;
  }[];
  score: number;
  maxScore: number;
  percentage: number;
  topicBreakdown: Record<string, { correct: number; total: number; percentage: number }>;
  timeSpentSeconds: number;
  tabSwitches: number;
  flaggedForReview: boolean;
  completedAt: Date;
}

const assessmentAttemptSchema = new Schema<IAssessmentAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment' },
    type: { type: String, enum: ['initial', 'aptitude', 'technical', 'company_sim'], required: true, index: true },
    title: { type: String, required: true },
    answers: {
      type: [
        {
          questionId: { type: Schema.Types.ObjectId, ref: 'Question' },
          selectedOptionIndex: { type: Number },
          isCorrect: { type: Boolean },
          topic: { type: String },
          category: { type: String },
        },
      ],
      default: [],
    },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    percentage: { type: Number, required: true },
    topicBreakdown: { type: Schema.Types.Mixed, default: {} },
    timeSpentSeconds: { type: Number, default: 0 },
    tabSwitches: { type: Number, default: 0 },
    flaggedForReview: { type: Boolean, default: false },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'assessmentAttempts' }
);

export const AssessmentAttempt = mongoose.model<IAssessmentAttempt>('AssessmentAttempt', assessmentAttemptSchema);
