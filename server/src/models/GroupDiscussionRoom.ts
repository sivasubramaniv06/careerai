import mongoose, { Schema, Document } from 'mongoose';

export interface IGroupDiscussionRoom extends Document {
  title: string;
  topic: string;
  mode: 'ai' | 'human';
  status: 'waiting' | 'active' | 'completed';
  hostUserId: mongoose.Types.ObjectId;
  maxParticipants: number;
  durationMinutes: number;
  consentRecording: boolean;
  startedAt?: Date;
  endedAt?: Date;
  transcript: {
    speakerName: string;
    isAI: boolean;
    message: string;
    timestamp: Date;
  }[];
  summary?: string;
}

const groupDiscussionRoomSchema = new Schema<IGroupDiscussionRoom>(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    mode: { type: String, enum: ['ai', 'human'], required: true, index: true },
    status: { type: String, enum: ['waiting', 'active', 'completed'], default: 'waiting', index: true },
    hostUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    maxParticipants: { type: Number, default: 6 },
    durationMinutes: { type: Number, default: 15 },
    consentRecording: { type: Boolean, default: false },
    startedAt: { type: Date },
    endedAt: { type: Date },
    transcript: {
      type: [
        {
          speakerName: String,
          isAI: Boolean,
          message: String,
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    summary: { type: String },
  },
  { timestamps: true, collection: 'groupDiscussionRooms' }
);

export const GroupDiscussionRoom = mongoose.model<IGroupDiscussionRoom>('GroupDiscussionRoom', groupDiscussionRoomSchema);
