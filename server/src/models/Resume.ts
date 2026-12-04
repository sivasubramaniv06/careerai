import mongoose, { Schema, Document } from 'mongoose';

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  versionName: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSizeBytes: number;
  extractedText: string;
  parsedData: {
    education: string[];
    skills: string[];
    projects: string[];
    internships: string[];
    certifications: string[];
    experience: string[];
  };
  createdAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    versionName: { type: String, default: 'Resume v1' },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSizeBytes: { type: Number, required: true },
    extractedText: { type: String, default: '' },
    parsedData: {
      education: { type: [String], default: [] },
      skills: { type: [String], default: [] },
      projects: { type: [String], default: [] },
      internships: { type: [String], default: [] },
      certifications: { type: [String], default: [] },
      experience: { type: [String], default: [] },
    },
  },
  { timestamps: true, collection: 'resumes' }
);

export const Resume = mongoose.model<IResume>('Resume', resumeSchema);
