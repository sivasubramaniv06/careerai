import mongoose, { Schema, Document } from 'mongoose';

export interface IInterviewMessage extends Document {
  sessionId: mongoose.Types.ObjectId;
  sender: 'ai' | 'student' | 'system';
  content: string;
  questionTopic?: string;
  evaluationNote?: string;
  timestamp: Date;
}

const interviewMessageSchema = new Schema<IInterviewMessage>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: 'InterviewSession', required: true, index: true },
    sender: { type: String, enum: ['ai', 'student', 'system'], required: true },
    content: { type: String, required: true },
    questionTopic: { type: String },
    evaluationNote: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'interviewMessages' }
);

export const InterviewMessage = mongoose.model<IInterviewMessage>('InterviewMessage', interviewMessageSchema);
