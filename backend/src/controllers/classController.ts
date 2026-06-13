import type { Response, NextFunction } from 'express';
import { Class } from '../models/Class.ts';
import { Teacher } from '../models/Teacher.ts';
import { Student } from '../models/Student.ts';
import { Attendance } from '../models/Attendance.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
export const getClasses = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    let query = {};
    if (req.user.role === 'teacher') {
      query = { classTeacher: req.user.referenceId };
    }

    const classes = await Class.find(query)
      .populate('classTeacher', 'name email')
      .populate('students', 'name studentId email attendanceRate avgScore riskLevel counselStatus');

    res.json(classes);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a class
// @route   POST /api/classes
// @access  Private (Admin only)
export const createClass = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, gradeLevel, academicYear, classTeacherId } = req.body;

    const teacher = await Teacher.findById(classTeacherId);
    if (!teacher) {
      res.status(400).json({ message: 'Invalid teacher ID: Teacher does not exist' });
      return;
    }

    const classObj = await Class.create({
      name,
      gradeLevel,
      academicYear,
      classTeacher: classTeacherId,
      students: [],
    });

    // Add class reference to Teacher classes list
    teacher.classes.push(classObj._id as any);
    await teacher.save();

    res.status(201).json(classObj);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a class
// @route   PUT /api/classes/:id
// @access  Private (Admin only)
export const updateClass = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const classObj = await Class.findById(req.params.id);

    if (!classObj) {
      res.status(404).json({ message: 'Class not found' });
      return;
    }

    const { name, gradeLevel, academicYear, classTeacherId } = req.body;

    // Check if teacher changed
    if (classTeacherId && classTeacherId !== classObj.classTeacher.toString()) {
      // Remove from old teacher list
      const oldTeacher = await Teacher.findById(classObj.classTeacher);
      if (oldTeacher) {
        oldTeacher.classes = oldTeacher.classes.filter(c => c.toString() !== classObj._id.toString()) as any;
        await oldTeacher.save();
      }

      // Add to new teacher list
      const newTeacher = await Teacher.findById(classTeacherId);
      if (newTeacher) {
        newTeacher.classes.push(classObj._id as any);
        await newTeacher.save();
      }
      classObj.classTeacher = classTeacherId;
    }

    classObj.name = name ?? classObj.name;
    classObj.gradeLevel = gradeLevel ?? classObj.gradeLevel;
    classObj.academicYear = academicYear ?? classObj.academicYear;

    const updatedClass = await classObj.save();
    res.json(updatedClass);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a class
// @route   DELETE /api/classes/:id
// @access  Private (Admin only)
export const deleteClass = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const classObj = await Class.findById(req.params.id);

    if (!classObj) {
      res.status(404).json({ message: 'Class not found' });
      return;
    }

    // Remove from assigned teacher classes list
    const teacher = await Teacher.findById(classObj.classTeacher);
    if (teacher) {
      teacher.classes = teacher.classes.filter(c => c.toString() !== classObj._id.toString()) as any;
      await teacher.save();
    }

    await classObj.deleteOne();
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Record class attendance
// @route   POST /api/classes/:id/attendance
// @access  Private (Admin & Teacher only)
export const recordClassAttendance = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const classId = req.params.id;
    const { date, attendanceRecords } = req.body; // attendanceRecords: Array of { studentId: string, status: 'Present' | 'Absent' | 'Late' }

    if (!date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
      res.status(400).json({ message: 'Missing parameters: date and attendanceRecords array are required.' });
      return;
    }

    const classObj = await Class.findById(classId);
    if (!classObj) {
      res.status(404).json({ message: 'Class not found' });
      return;
    }

    const recordDate = new Date(date);
    // Set hours to midnight to normalize date checks
    recordDate.setUTCHours(0, 0, 0, 0);

    for (const record of attendanceRecords) {
      const { studentId, status } = record;

      // Create or Update attendance entry
      await Attendance.findOneAndUpdate(
        { studentId, date: recordDate },
        {
          studentId,
          classId,
          date: recordDate,
          status,
          recordedBy: req.user._id as any,
        },
        { upsert: true, new: true }
      );

      // Recalculate student attendance rate
      const totalLogs = await Attendance.countDocuments({ studentId });
      const presentLogs = await Attendance.countDocuments({ studentId, status: 'Present' });
      const lateLogs = await Attendance.countDocuments({ studentId, status: 'Late' });

      const attendanceRate = totalLogs > 0
        ? Math.round(((presentLogs + lateLogs * 0.5) / totalLogs) * 100)
        : 100;

      await Student.findByIdAndUpdate(studentId, { attendanceRate });
    }

    res.json({ message: 'Attendance records saved and attendance rates synchronized successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance records for a class on a specific date or historical range
// @route   GET /api/classes/:id/attendance
// @access  Private (Admin & Teacher only)
export const getClassAttendance = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const classId = req.params.id;
    const { date } = req.query;

    let query: Record<string, any> = { classId };

    if (date) {
      const searchDate = new Date(date as string);
      searchDate.setUTCHours(0, 0, 0, 0);
      query.date = searchDate;
    }

    const records = await Attendance.find(query).populate('studentId', 'name studentId');
    res.json(records);
  } catch (error) {
    next(error);
  }
};
