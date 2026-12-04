import mongoose, { Schema, Document } from 'mongoose';

export type ApplicationStage =
  | 'interested'
  | 'applied'
  | 'assessment'
  | 'technical_interview'
  | 'hr_interview'
  | 'selected'
  | 'rejected'
  | 'offer_received';

export interface IJobApplication extends Document {
  userId: mongoose.Types.ObjectId;
  jobListingId?: mongoose.Types.ObjectId;
  companyName: string;
  roleTitle: string;
  location: string;
  packageLPA?: number;
  stage: ApplicationStage;
  interviewDate?: Date;
  recruiterNotes?: string;
  offerLetterPath?: string;
  updatedAt: Date;
}

const jobApplicationSchema = new Schema<IJobApplication>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobListingId: { type: Schema.Types.ObjectId, ref: 'JobListing' },
    companyName: { type: String, required: true },
    roleTitle: { type: String, required: true },
    location: { type: String, default: 'Bengaluru' },
    packageLPA: { type: Number },
    stage: {
      type: String,
      enum: ['interested', 'applied', 'assessment', 'technical_interview', 'hr_interview', 'selected', 'rejected', 'offer_received'],
      default: 'interested',
      index: true,
    },
    interviewDate: { type: Date },
    recruiterNotes: { type: String },
    offerLetterPath: { type: String },
  },
  { timestamps: true, collection: 'jobApplications' }
);

export const JobApplication = mongoose.model<IJobApplication>('JobApplication', jobApplicationSchema);
