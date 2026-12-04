import mongoose, { Schema, Document } from 'mongoose';

export interface IInterviewSession extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'technical' | 'hr' | 'managerial' | 'project' | 'behavioural' | 'company' | 'domain' | 'friendly_coach' | 'strict_panel' | 'gd_moderator' | 'english_trainer';
  roleSlug: string;
  companySlug?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'active' | 'completed' | 'cancelled';
  consentCamera: boolean;
  consentRecording: boolean;
  recordingRetentionDays: number;
  startedAt: Date;
  endedAt?: Date;
  durationSeconds: number;
  integrityFlags: {
    tabSwitches: number;
    cameraInterruptions: number;
    multipleFacesDetected: number;
  };
  evaluation?: {
    technicalCorrectness: number;
    relevance: number;
    conceptualUnderstanding: number;
    communicationClarity: number;
    structure: number;
    problemSolving: number;
    timeManagement: number;
    overallScore: number;
    communicationMetrics?: {
      grammar: number;
      vocabulary: number;
      sentenceConstruction: number;
      clarity: number;
      relevance: number;
      answerStructure: number;
      professionalCommunication: number;
      conciseness: number;
    };
    strengths: string[];
    weaknesses: string[];
    summary: string;
  };
  isDemoMode: boolean;
}

const interviewSessionSchema = new Schema<IInterviewSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['technical', 'hr', 'managerial', 'project', 'behavioural', 'company', 'domain', 'friendly_coach', 'strict_panel', 'gd_moderator', 'english_trainer'],
      required: true,
    },
    roleSlug: { type: String, required: true },
    companySlug: { type: String },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active', index: true },
    consentCamera: { type: Boolean, default: false },
    consentRecording: { type: Boolean, default: false },
    recordingRetentionDays: { type: Number, default: 30 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    durationSeconds: { type: Number, default: 0 },
    integrityFlags: {
      tabSwitches: { type: Number, default: 0 },
      cameraInterruptions: { type: Number, default: 0 },
      multipleFacesDetected: { type: Number, default: 0 },
    },
    evaluation: {
      technicalCorrectness: Number,
      relevance: Number,
      conceptualUnderstanding: Number,
      communicationClarity: Number,
      structure: Number,
      problemSolving: Number,
      timeManagement: Number,
      overallScore: Number,
      communicationMetrics: { type: Schema.Types.Mixed },
      strengths: [String],
      weaknesses: [String],
      summary: String,
    },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'interviewSessions' }
);

export const InterviewSession = mongoose.model<IInterviewSession>('InterviewSession', interviewSessionSchema);
