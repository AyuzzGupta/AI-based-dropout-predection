import type { Response, NextFunction } from 'express';
import { Student } from '../models/Student.ts';
import { Teacher } from '../models/Teacher.ts';
import { Class } from '../models/Class.ts';
import { Grade } from '../models/Grades.ts';
import { Attendance } from '../models/Attendance.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Get dashboard metrics summary
// @route   GET /api/dashboard/summary
// @access  Private
export const getDashboardSummary = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const role = req.user.role;

    if (role === 'admin') {
      // 1. System-wide Admin Summary
      const totalStudents = await Student.countDocuments();
      const totalTeachers = await Teacher.countDocuments();
      const totalClasses = await Class.countDocuments();

      const highRisk = await Student.countDocuments({ riskLevel: 'High' });
      const mediumRisk = await Student.countDocuments({ riskLevel: 'Medium' });
      const lowRisk = await Student.countDocuments({ riskLevel: 'Low' });

      res.json({
        role: 'admin',
        metrics: {
          totalStudents,
          totalTeachers,
          totalClasses,
          highRisk,
          mediumRisk,
          lowRisk,
        },
      });
      return;
    }

    if (role === 'teacher') {
      // 2. Teacher Classroom Summary
      const teacherId = req.user.referenceId;
      const classes = await Class.find({ classTeacher: teacherId });
      const classIds = classes.map(c => c._id);

      const students = await Student.find({ classId: { $in: classIds } });
      
      const totalStudents = students.length;
      const highRisk = students.filter(s => s.riskLevel === 'High').length;
      const mediumRisk = students.filter(s => s.riskLevel === 'Medium').length;
      const lowRisk = students.filter(s => s.riskLevel === 'Low').length;

      res.json({
        role: 'teacher',
        metrics: {
          totalClasses: classes.length,
          totalStudents,
          highRisk,
          mediumRisk,
          lowRisk,
        },
      });
      return;
    }

    if (role === 'student') {
      // 3. Student Personal Dashboard
      const studentId = req.user.referenceId;
      const student = await Student.findById(studentId).populate('classId', 'name');

      if (!student) {
        res.status(404).json({ message: 'Student profile not found' });
        return;
      }

      // Fetch student grades and attendance
      const gradesCount = await Grade.countDocuments({ studentId });
      const attendancePresent = await Attendance.countDocuments({ studentId, status: 'Present' });
      const attendanceAbsent = await Attendance.countDocuments({ studentId, status: 'Absent' });
      const attendanceLate = await Attendance.countDocuments({ studentId, status: 'Late' });
      const totalAttendanceLogs = attendancePresent + attendanceAbsent + attendanceLate;

      // Compute actual attendance rate locally as a validation
      const calculatedAttendance = totalAttendanceLogs > 0 
        ? Math.round(((attendancePresent + attendanceLate * 0.5) / totalAttendanceLogs) * 100) 
        : student.attendanceRate;

      // Class averages to show on student dashboard
      const classStudents = await Student.find({ classId: student.classId });
      const classAvgScoreSum = classStudents.reduce((acc, s) => acc + s.avgScore, 0);
      const classAvgScore = classStudents.length > 0 ? Math.round(classAvgScoreSum / classStudents.length) : 70;

      res.json({
        role: 'student',
        student,
        metrics: {
          attendanceRate: calculatedAttendance,
          avgScore: student.avgScore,
          feesDueDays: student.feesDueDays,
          riskLevel: student.riskLevel,
          counselStatus: student.counselStatus,
          attempts: student.attempts,
        },
        classComparison: {
          classAvgScore,
          studentAvgScore: student.avgScore,
        },
        attendanceCounts: {
          present: attendancePresent,
          absent: attendanceAbsent,
          late: attendanceLate,
        },
      });
      return;
    }

    res.status(400).json({ message: 'Invalid user role' });
  } catch (error) {
    next(error);
  }
};
