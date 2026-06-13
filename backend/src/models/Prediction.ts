import mongoose, { Schema, Document } from 'mongoose';

export interface IPrediction extends Document {
  studentId: mongoose.Types.ObjectId;
  chance: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  predictionDate: Date;
  metrics: {
    attendanceRate: number;
    avgScore: number;
    feesDueDays: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const PredictionSchema: Schema = new Schema(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    chance: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    predictionDate: {
      type: Date,
      default: Date.now,
    },
    metrics: {
      attendanceRate: { type: Number, required: true },
      avgScore: { type: Number, required: true },
      feesDueDays: { type: Number, required: true },
    },
  },
  {
    timestamps: true,
  }
);

export const Prediction = mongoose.model<IPrediction>('Prediction', PredictionSchema);
