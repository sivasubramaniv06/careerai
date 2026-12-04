import mongoose, { Schema, Document } from 'mongoose';

export interface IFacultyProfile extends Document {
  userId: mongoose.Types.ObjectId;
  college: string;
  department: string;
  designation: string;
  employeeId: string;
  managedDepartments: string[];
  createdAt: Date;
  updatedAt: Date;
}

const facultyProfileSchema = new Schema<IFacultyProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    college: { type: String, default: '', trim: true },
    department: { type: String, default: 'Training & Placement Cell', trim: true },
    designation: { type: String, default: 'Placement Coordinator', trim: true },
    employeeId: { type: String, default: '', trim: true },
    managedDepartments: { type: [String], default: ['Computer Science & Engineering'] },
  },
  { timestamps: true, collection: 'facultyProfiles' }
);

export const FacultyProfile = mongoose.model<IFacultyProfile>('FacultyProfile', facultyProfileSchema);
