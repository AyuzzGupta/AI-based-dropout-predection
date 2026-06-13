import type { Response, NextFunction } from 'express';
import { getPredictionAI } from '../services/geminiService.ts';
import { Prediction } from '../models/Prediction.ts';
import { Student } from '../models/Student.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Calculate dropout prediction & save if studentId is provided
// @route   POST /api/predictions/predict
// @access  Private (Admin & Teacher only, or Student accessing their own)
export const predictDropoutRisk = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { attendanceRate, avgScore, feesDueDays, studentId } = req.body;

    if (attendanceRate === undefined || avgScore === undefined || feesDueDays === undefined) {
      res.status(400).json({ message: 'Missing parameters: attendanceRate, avgScore, feesDueDays are required.' });
      return;
    }

    // Role-based validation
    if (req.user.role === 'student') {
      if (!studentId || studentId !== req.user.referenceId.toString()) {
        res.status(403).json({ message: 'Forbidden: Students can only run predictions for themselves.' });
        return;
      }
    }

    // 1. Call Gemini Service (with local fallback logic if key missing)
    const result = await getPredictionAI(Number(attendanceRate), Number(avgScore), Number(feesDueDays));

    // 2. If studentId is provided, save prediction log and update Student cache
    if (studentId) {
      const student = await Student.findById(studentId);
      if (!student) {
        res.status(404).json({ message: 'Student profile not found' });
        return;
      }

      // Save to prediction log collection
      await Prediction.create({
        studentId: student._id,
        chance: result.chance,
        riskLevel: result.riskLevel,
        predictionDate: new Date(),
        metrics: {
          attendanceRate: Number(attendanceRate),
          avgScore: Number(avgScore),
          feesDueDays: Number(feesDueDays),
        },
      });

      // Update student profile cache attributes
      student.attendanceRate = Number(attendanceRate);
      student.avgScore = Number(avgScore);
      student.feesDueDays = Number(feesDueDays);
      student.riskLevel = result.riskLevel;
      await student.save();
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get prediction history for a student
// @route   GET /api/predictions/history/:studentId
// @access  Private
export const getPredictionHistory = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { studentId } = req.params;

    if (req.user.role === 'student' && req.user.referenceId.toString() !== studentId) {
      res.status(403).json({ message: 'Forbidden: You cannot view this student\'s history.' });
      return;
    }

    const history = await Prediction.find({ studentId }).sort({ predictionDate: -1 });
    res.json(history);
  } catch (error) {
    next(error);
  }
};
