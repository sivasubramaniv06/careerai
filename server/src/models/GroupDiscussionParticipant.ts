import mongoose, { Schema, Document } from 'mongoose';

export interface IGroupDiscussionParticipant extends Document {
  roomId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  displayName: string;
  isAI: boolean;
  aiPersonaRole?: string;
  aiStance?: string;
  handRaised: boolean;
  speakingTurns: number;
  evaluation?: {
    topicUnderstanding: number;
    logicalReasoning: number;
    communicationClarity: number;
    relevance: number;
    listening: number;
    respectfulDisagreement: number;
    participation: number;
    evidenceSupport: number;
    overallScore: number;
    feedback: string;
  };
}

const gdParticipantSchema = new Schema<IGroupDiscussionParticipant>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: 'GroupDiscussionRoom', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    displayName: { type: String, required: true },
    isAI: { type: Boolean, default: false },
    aiPersonaRole: { type: String },
    aiStance: { type: String },
    handRaised: { type: Boolean, default: false },
    speakingTurns: { type: Number, default: 0 },
    evaluation: {
      topicUnderstanding: Number,
      logicalReasoning: Number,
      communicationClarity: Number,
      relevance: Number,
      listening: Number,
      respectfulDisagreement: Number,
      participation: Number,
      evidenceSupport: Number,
      overallScore: Number,
      feedback: String,
    },
  },
  { timestamps: true, collection: 'groupDiscussionParticipants' }
);

export const GroupDiscussionParticipant = mongoose.model<IGroupDiscussionParticipant>(
  'GroupDiscussionParticipant',
  gdParticipantSchema
);
