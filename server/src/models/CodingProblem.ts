import mongoose, { Schema, Document } from 'mongoose';

export interface ICodingProblem extends Document {
  slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  hiddenTestCases: { input: string; expectedOutput: string }[];
  starterCode: {
    java: string;
    python: string;
    c: string;
    cpp: string;
    javascript: string;
  };
  timeLimitMs: number;
  memoryLimitMb: number;
  roleSlugs: string[];
  companySlugs: string[];
}

const codingProblemSchema = new Schema<ICodingProblem>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy', index: true },
    topic: { type: String, required: true, index: true },
    description: { type: String, required: true },
    inputFormat: { type: String, default: '' },
    outputFormat: { type: String, default: '' },
    constraints: { type: [String], default: [] },
    examples: {
      type: [{ input: String, output: String, explanation: String }],
      default: [],
    },
    hiddenTestCases: {
      type: [{ input: String, expectedOutput: String }],
      default: [],
    },
    starterCode: {
      java: { type: String, default: '' },
      python: { type: String, default: '' },
      c: { type: String, default: '' },
      cpp: { type: String, default: '' },
      javascript: { type: String, default: '' },
    },
    timeLimitMs: { type: Number, default: 2000 },
    memoryLimitMb: { type: Number, default: 256 },
    roleSlugs: { type: [String], default: [] },
    companySlugs: { type: [String], default: [] },
  },
  { timestamps: true, collection: 'codingProblems' }
);

export const CodingProblem = mongoose.model<ICodingProblem>('CodingProblem', codingProblemSchema);
