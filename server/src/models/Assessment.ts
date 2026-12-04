import mongoose, { Schema, Document } from 'mongoose';

export interface IAssessment extends Document {
  title: string;
  type: 'initial' | 'aptitude' | 'technical' | 'company_sim';
  domainSlug?: string;
  roleSlug?: string;
  companySlug?: string;
  durationMinutes: number;
  negativeMarking: number;
  questionIds: mongoose.Types.ObjectId[];
  createdBy?: mongoose.Types.ObjectId;
  isActive: boolean;
}

const assessmentSchema = new Schema<IAssessment>(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['initial', 'aptitude', 'technical', 'company_sim'], required: true, index: true },
    domainSlug: { type: String },
    roleSlug: { type: String },
    companySlug: { type: String },
    durationMinutes: { type: Number, default: 30 },
    negativeMarking: { type: Number, default: 0 },
    questionIds: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'assessments' }
);

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);
