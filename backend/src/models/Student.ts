import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  name: string;
  email: string;
  studentId: string;
  parentContact?: string;
  admissionDate: Date;
  classId: mongoose.Types.ObjectId;
  attendanceRate: number; // cached percentage (0-100)
  avgScore: number;       // cached average score (0-100)
  attempts: number;       // number of attempts
  feesDueDays: number;    // number of days fees are overdue
  riskLevel: 'Low' | 'Medium' | 'High';
  counselStatus: 'Pending' | 'Done';
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    parentContact: {
      type: String,
      trim: true,
    },
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    attendanceRate: {
      type: Number,
      default: 100,
    },
    avgScore: {
      type: Number,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 1,
    },
    feesDueDays: {
      type: Number,
      default: 0,
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Low',
    },
    counselStatus: {
      type: String,
      enum: ['Pending', 'Done'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

export const Student = mongoose.model<IStudent>('Student', StudentSchema);
