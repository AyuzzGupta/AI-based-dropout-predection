import type { Response, NextFunction } from 'express';
import { getCounselingSuggestion } from '../services/geminiService.ts';
import { Student } from '../models/Student.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Get counseling tips from Gemini Assistant
// @route   POST /api/ai/counsel
// @access  Private (Admin & Teacher only, or Student discussing their own data)
export const getCounselingTips = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { question, studentId } = req.body;

    if (!question || !question.trim()) {
      res.status(400).json({ message: 'Missing parameter: question is required.' });
      return;
    }

    // Role safety validation
    if (req.user.role === 'student') {
      if (studentId && studentId !== req.user.referenceId.toString()) {
        res.status(403).json({ message: 'Forbidden: Students cannot access counseling sheets for other students.' });
        return;
      }
    }

    let studentData = undefined;

    if (studentId) {
      const student = await Student.findById(studentId);
      if (student) {
        studentData = {
          name: student.name,
          riskLevel: student.riskLevel,
          attendanceRate: student.attendanceRate,
          avgScore: student.avgScore,
          attempts: student.attempts,
          feesDueDays: student.feesDueDays,
        };
      }
    }

    const responseText = await getCounselingSuggestion(question, studentData);
    res.json({ response: responseText });
  } catch (error) {
    next(error);
  }
};
