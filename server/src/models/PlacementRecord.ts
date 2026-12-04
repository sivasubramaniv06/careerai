import mongoose, { Schema, Document } from 'mongoose';

export interface IPlacementRecord extends Document {
  college: string;
  graduationYear: number;
  companyName: string;
  roleTitle: string;
  packageLPA: number;
  domainSlug: string;
  isVerified: boolean;
  source: string;
  recordedAt: Date;
}

const placementRecordSchema = new Schema<IPlacementRecord>(
  {
    college: { type: String, required: true, index: true },
    graduationYear: { type: Number, required: true, index: true },
    companyName: { type: String, required: true },
    roleTitle: { type: String, required: true },
    packageLPA: { type: Number, required: true },
    domainSlug: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    source: { type: String, default: 'Sample Placement Dataset' },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'placementRecords' }
);

export const PlacementRecord = mongoose.model<IPlacementRecord>('PlacementRecord', placementRecordSchema);
