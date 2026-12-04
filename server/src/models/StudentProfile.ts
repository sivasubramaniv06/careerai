import mongoose, { Schema, Document } from 'mongoose';

export interface IProjectItem {
  title: string;
  description: string;
  techStack: string[];
  link?: string;
}

export interface IInternshipItem {
  company: string;
  role: string;
  duration: string;
  description: string;
}

export interface IStudentProfile extends Document {
  userId: mongoose.Types.ObjectId;
  college: string;
  degree: string;
  department: string;
  graduationYear: number;
  cgpaOrPercentage: number;
  programmingLanguages: string[];
  technicalSkills: string[];
  projects: IProjectItem[];
  internships: IInternshipItem[];
  certifications: string[];
  preferredLocations: string[];
  expectedSalaryLPA: number;
  careerInterests: string[];
  selectedDomainSlug?: string;
  selectedRoleSlug?: string;
  initialAssessmentCompleted: boolean;
  readinessScore: number;
  streakDays: number;
  totalLearningHours: number;
  dailyGoalMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const studentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    college: { type: String, default: '', trim: true },
    degree: { type: String, default: 'B.Tech / B.E.', trim: true },
    department: { type: String, default: 'Computer Science & Engineering', trim: true, index: true },
    graduationYear: { type: Number, default: 2027 },
    cgpaOrPercentage: { type: Number, default: 0 },
    programmingLanguages: { type: [String], default: [] },
    technicalSkills: { type: [String], default: [] },
    projects: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, default: '' },
          techStack: { type: [String], default: [] },
          link: { type: String },
        },
      ],
      default: [],
    },
    internships: {
      type: [
        {
          company: { type: String, required: true },
          role: { type: String, required: true },
          duration: { type: String, default: '' },
          description: { type: String, default: '' },
        },
      ],
      default: [],
    },
    certifications: { type: [String], default: [] },
    preferredLocations: { type: [String], default: ['Bengaluru', 'Hyderabad', 'Chennai'] },
    expectedSalaryLPA: { type: Number, default: 6 },
    careerInterests: { type: [String], default: [] },
    selectedDomainSlug: { type: String, index: true },
    selectedRoleSlug: { type: String, index: true },
    initialAssessmentCompleted: { type: Boolean, default: false },
    readinessScore: { type: Number, default: 0, min: 0, max: 100 },
    streakDays: { type: Number, default: 0 },
    totalLearningHours: { type: Number, default: 0 },
    dailyGoalMinutes: { type: Number, default: 60 },
  },
  { timestamps: true, collection: 'studentProfiles' }
);

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', studentProfileSchema);
