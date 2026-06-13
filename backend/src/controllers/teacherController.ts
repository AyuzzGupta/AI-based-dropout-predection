import type { Request, Response, NextFunction } from 'express';
import { Teacher } from '../models/Teacher.ts';
import { Class } from '../models/Class.ts';

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin only)
export const getTeachers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const teachers = await Teacher.find().populate('classes', 'name gradeLevel');
    res.json(teachers);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a teacher
// @route   POST /api/teachers
// @access  Private (Admin only)
export const createTeacher = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, employeeId, department } = req.body;

    const teacherExists = await Teacher.findOne({ email });
    if (teacherExists) {
      res.status(400).json({ message: 'Teacher already exists with this email' });
      return;
    }

    const teacher = await Teacher.create({
      name,
      email,
      employeeId,
      department,
      classes: [],
    });

    res.status(201).json(teacher);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a teacher
// @route   PUT /api/teachers/:id
// @access  Private (Admin only)
export const updateTeacher = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    const { name, email, department, employeeId } = req.body;

    teacher.name = name ?? teacher.name;
    teacher.email = email ?? teacher.email;
    teacher.department = department ?? teacher.department;
    teacher.employeeId = employeeId ?? teacher.employeeId;

    const updatedTeacher = await teacher.save();
    res.json(updatedTeacher);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin only)
export const deleteTeacher = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    // Unassign classes from this teacher
    await Class.updateMany(
      { classTeacher: teacher._id },
      { $unset: { classTeacher: 1 } }
    );

    await teacher.deleteOne();
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    next(error);
  }
};
