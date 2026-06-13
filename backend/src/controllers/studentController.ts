import type { Response, NextFunction } from 'express';
import { Student } from '../models/Student.ts';
import { Class } from '../models/Class.ts';
import { Grade } from '../models/Grades.ts';
import { Attendance } from '../models/Attendance.ts';
import { Prediction } from '../models/Prediction.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Get all students
// @route   GET /api/students
// @access  Private
export const getStudents = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    let query = {};

    if (req.user.role === 'teacher') {
      // Find classes assigned to this teacher
      const classes = await Class.find({ classTeacher: req.user.referenceId });
      const classIds = classes.map(c => c._id);
      query = { classId: { $in: classIds } };
    } else if (req.user.role === 'student') {
      // Students can only see themselves
      query = { _id: req.user.referenceId };
    }

    const students = await Student.find(query).populate('classId', 'name gradeLevel');
    res.json(students);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student details
// @route   GET /api/students/:id
// @access  Private
export const getStudentById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const studentId = req.params.id;

    // Authorization: Students can only view their own profile
    if (req.user.role === 'student' && req.user.referenceId.toString() !== studentId) {
      res.status(403).json({ message: 'Forbidden: You can only access your own profile' });
      return;
    }

    const student = await Student.findById(studentId).populate('classId', 'name gradeLevel classTeacher');
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    // Fetch related logs
    const grades = await Grade.find({ studentId: student._id }).sort({ date: -1 });
    const attendanceLogs = await Attendance.find({ studentId: student._id }).sort({ date: -1 }).limit(100);
    const predictions = await Prediction.find({ studentId: student._id }).sort({ predictionDate: -1 });

    res.json({
      student,
      grades,
      attendance: attendanceLogs,
      predictions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new student
// @route   POST /api/students
// @access  Private (Admin/Teacher only)
export const createStudent = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, studentId, parentContact, classId, feesDueDays, attendanceRate, avgScore, attempts } = req.body;

    const classObj = await Class.findById(classId);
    if (!classObj) {
      res.status(400).json({ message: 'Invalid classId: Class does not exist' });
      return;
    }

    const student = await Student.create({
      name,
      email,
      studentId,
      parentContact,
      classId,
      attendanceRate: attendanceRate || 100,
      avgScore: avgScore || 0,
      attempts: attempts || 1,
      feesDueDays: feesDueDays || 0,
      riskLevel: 'Low',
      counselStatus: 'Pending',
    });

    // Link student in Class roster
    classObj.students.push(student._id as any);
    await classObj.save();

    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private (Admin/Teacher only)
export const updateStudent = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const { name, email, parentContact, classId, feesDueDays, riskLevel, counselStatus, attendanceRate, avgScore, attempts } = req.body;

    // Check if class changed
    if (classId && classId !== student.classId.toString()) {
      const oldClass = await Class.findById(student.classId);
      if (oldClass) {
        oldClass.students = oldClass.students.filter(s => s.toString() !== student._id.toString()) as any;
        await oldClass.save();
      }

      const newClass = await Class.findById(classId);
      if (newClass) {
        newClass.students.push(student._id as any);
        await newClass.save();
      }
      student.classId = classId;
    }

    student.name = name ?? student.name;
    student.email = email ?? student.email;
    student.parentContact = parentContact ?? student.parentContact;
    student.feesDueDays = feesDueDays !== undefined ? Number(feesDueDays) : student.feesDueDays;
    student.riskLevel = riskLevel ?? student.riskLevel;
    student.counselStatus = counselStatus ?? student.counselStatus;
    student.attendanceRate = attendanceRate !== undefined ? Number(attendanceRate) : student.attendanceRate;
    student.avgScore = avgScore !== undefined ? Number(avgScore) : student.avgScore;
    student.attempts = attempts !== undefined ? Number(attempts) : student.attempts;

    const updatedStudent = await student.save();
    res.json(updatedStudent);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private (Admin only)
export const deleteStudent = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    // Remove from Class roster
    const classObj = await Class.findById(student.classId);
    if (classObj) {
      classObj.students = classObj.students.filter(s => s.toString() !== student._id.toString()) as any;
      await classObj.save();
    }

    // Delete related logs
    await Grade.deleteMany({ studentId: student._id });
    await Attendance.deleteMany({ studentId: student._id });
    await Prediction.deleteMany({ studentId: student._id });

    await student.deleteOne();
    res.json({ message: 'Student profile deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Record student grade
// @route   POST /api/students/:id/grades
// @access  Private (Admin & Teacher only)
export const recordStudentGrade = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const studentId = req.params.id;
    const { subject, assessmentName, score, maxScore, date, term } = req.body;

    if (!subject || !assessmentName || score === undefined || !term) {
      res.status(400).json({ message: 'Missing parameters: subject, assessmentName, score, and term are required.' });
      return;
    }

    const student = await Student.findById(studentId);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const grade = await Grade.create({
      studentId,
      classId: student.classId,
      subject,
      assessmentName,
      score: Number(score),
      maxScore: Number(maxScore || 100),
      date: date ? new Date(date) : new Date(),
      term,
    });

    // Recalculate student average score
    const grades = await Grade.find({ studentId });
    const totalPercentage = grades.reduce((acc, g) => acc + (g.score / g.maxScore) * 100, 0);
    const avgScore = grades.length > 0 ? Math.round(totalPercentage / grades.length) : 0;

    student.avgScore = avgScore;
    await student.save();

    res.status(201).json(grade);
  } catch (error) {
    next(error);
  }
};
