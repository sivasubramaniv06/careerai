import mongoose, { Schema, Document } from 'mongoose';

export interface ICodingSubmission extends Document {
  userId: mongoose.Types.ObjectId;
  problemId: mongoose.Types.ObjectId;
  language: 'java' | 'python' | 'c' | 'cpp' | 'javascript';
  code: string;
  status: 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'time_limit' | 'sandbox_unavailable';
  passedCases: number;
  totalCases: number;
  executionTimeMs: number;
  output: string;
  errorMessage?: string;
  submittedAt: Date;
}

const codingSubmissionSchema = new Schema<ICodingSubmission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problemId: { type: Schema.Types.ObjectId, ref: 'CodingProblem', required: true, index: true },
    language: { type: String, enum: ['java', 'python', 'c', 'cpp', 'javascript'], required: true },
    code: { type: String, required: true },
    status: {
      type: String,
      enum: ['accepted', 'wrong_answer', 'compile_error', 'runtime_error', 'time_limit', 'sandbox_unavailable'],
      required: true,
    },
    passedCases: { type: Number, default: 0 },
    totalCases: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 },
    output: { type: String, default: '' },
    errorMessage: { type: String },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'codingSubmissions' }
);

export const CodingSubmission = mongoose.model<ICodingSubmission>('CodingSubmission', codingSubmissionSchema);
