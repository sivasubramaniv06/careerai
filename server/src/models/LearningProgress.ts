import mongoose, { Schema, Document } from 'mongoose';

export interface ILearningProgress extends Document {
  userId: mongoose.Types.ObjectId;
  moduleSlug: string;
  topicTitle: string;
  completedLessons: string[];
  bookmarkedQuestions: string[];
  notes: string;
  learningMinutes: number;
  lastStudiedAt: Date;
}

const learningProgressSchema = new Schema<ILearningProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    moduleSlug: { type: String, required: true, index: true },
    topicTitle: { type: String, required: true },
    completedLessons: { type: [String], default: [] },
    bookmarkedQuestions: { type: [String], default: [] },
    notes: { type: String, default: '' },
    learningMinutes: { type: Number, default: 0 },
    lastStudiedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'learningProgress' }
);

learningProgressSchema.index({ userId: 1, moduleSlug: 1 }, { unique: true });

export const LearningProgress = mongoose.model<ILearningProgress>('LearningProgress', learningProgressSchema);
