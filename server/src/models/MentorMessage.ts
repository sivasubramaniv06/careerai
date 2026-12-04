import mongoose, { Schema, Document } from 'mongoose';

export interface IMentorMessage extends Document {
  userId: mongoose.Types.ObjectId;
  sender: 'user' | 'assistant';
  content: string;
  isDemoMode: boolean;
  createdAt: Date;
}

const mentorMessageSchema = new Schema<IMentorMessage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sender: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    isDemoMode: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'mentorMessages' }
);

export const MentorMessage = mongoose.model<IMentorMessage>('MentorMessage', mentorMessageSchema);
