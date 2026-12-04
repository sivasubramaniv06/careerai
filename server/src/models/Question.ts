import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  type: 'aptitude' | 'logical' | 'verbal' | 'technical' | 'output_prediction' | 'find_error' | 'scenario';
  category: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  roleSlugs: string[];
  companySlugs: string[];
  isSimulated: boolean;
}

const questionSchema = new Schema<IQuestion>(
  {
    type: {
      type: String,
      enum: ['aptitude', 'logical', 'verbal', 'technical', 'output_prediction', 'find_error', 'scenario'],
      required: true,
      index: true,
    },
    category: { type: String, required: true, index: true },
    topic: { type: String, required: true, index: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    prompt: { type: String, required: true },
    codeSnippet: { type: String },
    options: { type: [String], required: true },
    correctOptionIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    roleSlugs: { type: [String], default: [], index: true },
    companySlugs: { type: [String], default: [], index: true },
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'questions' }
);

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
