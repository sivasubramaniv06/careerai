import mongoose, { Schema, Document } from 'mongoose';

export interface ICareerRoadmap extends Document {
  userId: mongoose.Types.ObjectId;
  roleSlug: string;
  planDurationDays: 30 | 60 | 90;
  milestones: {
    week: number;
    title: string;
    topics: string[];
    tasks: { title: string; completed: boolean }[];
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const careerRoadmapSchema = new Schema<ICareerRoadmap>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roleSlug: { type: String, required: true },
    planDurationDays: { type: Number, enum: [30, 60, 90], default: 60 },
    milestones: {
      type: [
        {
          week: Number,
          title: String,
          topics: [String],
          tasks: [{ title: String, completed: { type: Boolean, default: false } }],
        },
      ],
      default: [],
    },
  },
  { timestamps: true, collection: 'careerRoadmaps' }
);

export const CareerRoadmap = mongoose.model<ICareerRoadmap>('CareerRoadmap', careerRoadmapSchema);
