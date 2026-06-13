import type { Response, NextFunction } from 'express';
import { Student } from '../models/Student.ts';
import { Class } from '../models/Class.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Get system or class-specific analytics for charts
// @route   GET /api/analytics
// @access  Private (Admin & Teacher only)
export const getAnalytics = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { classId } = req.query;
    let query: Record<string, any> = {};

    if (req.user.role === 'teacher') {
      // Teachers can only view analytics for their assigned classes
      const teacherClasses = await Class.find({ classTeacher: req.user.referenceId });
      const teacherClassIds = teacherClasses.map(c => c._id.toString());
      
      if (classId) {
        if (!teacherClassIds.includes(classId as string)) {
          res.status(403).json({ message: 'Forbidden: You do not teach this class' });
          return;
        }
        query.classId = classId;
      } else {
        query.classId = { $in: teacherClassIds };
      }
    } else if (req.user.role === 'admin') {
      if (classId) {
        query.classId = classId;
      }
    } else {
      res.status(403).json({ message: 'Forbidden: Students cannot access analytics dashboard' });
      return;
    }

    const students = await Student.find(query);

    // 1. Calculate Average Attendance Rate per Risk Level
    const riskGroups: Record<string, { totalAttendance: number; count: number }> = {
      Low: { totalAttendance: 0, count: 0 },
      Medium: { totalAttendance: 0, count: 0 },
      High: { totalAttendance: 0, count: 0 },
    };

    students.forEach((student) => {
      const rl = student.riskLevel;
      if (riskGroups[rl]) {
        riskGroups[rl].totalAttendance += student.attendanceRate;
        riskGroups[rl].count += 1;
      }
    });

    const attendanceByRisk = Object.entries(riskGroups).map(([name, data]) => ({
      name,
      'Average Attendance': data.count > 0 ? Math.round(data.totalAttendance / data.count) : 0,
    }));

    // 2. Grade Distribution (A, B, C, D, F)
    const gradeCounts = {
      'A (90+)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'F (<60)': 0,
    };

    students.forEach((student) => {
      const score = student.avgScore;
      if (score >= 90) gradeCounts['A (90+)'] += 1;
      else if (score >= 80) gradeCounts['B (80-89)'] += 1;
      else if (score >= 70) gradeCounts['C (70-79)'] += 1;
      else if (score >= 60) gradeCounts['D (60-69)'] += 1;
      else gradeCounts['F (<60)'] += 1;
    });

    const gradeDistribution = Object.entries(gradeCounts).map(([name, value]) => ({
      name,
      value,
    }));

    // 3. Risk Level Distribution count
    const riskDistribution = [
      { name: 'High Risk', value: students.filter(s => s.riskLevel === 'High').length, color: '#EF4444' },
      { name: 'Medium Risk', value: students.filter(s => s.riskLevel === 'Medium').length, color: '#F97316' },
      { name: 'Low Risk', value: students.filter(s => s.riskLevel === 'Low').length, color: '#22C55E' },
    ];

    // 4. Metrics overview averages
    const totalStudents = students.length;
    const avgAttendance = totalStudents > 0 
      ? Math.round(students.reduce((acc, s) => acc + s.attendanceRate, 0) / totalStudents) 
      : 0;
    const avgScore = totalStudents > 0 
      ? Math.round(students.reduce((acc, s) => acc + s.avgScore, 0) / totalStudents) 
      : 0;

    res.json({
      attendanceByRisk,
      gradeDistribution,
      riskDistribution,
      summary: {
        totalStudents,
        avgAttendance,
        avgScore,
      },
    });
  } catch (error) {
    next(error);
  }
};
