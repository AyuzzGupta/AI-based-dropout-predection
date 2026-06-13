import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.ts';
import { Admin } from '../models/Admin.ts';
import { Teacher } from '../models/Teacher.ts';
import { Student } from '../models/Student.ts';
import { Class } from '../models/Class.ts';
import { envConfig } from '../config/envConfig.ts';
import type { IAuthRequest } from '../middleware/authMiddleware.ts';

const generateToken = (id: string): string => {
  return jwt.sign({ id }, envConfig.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role, employeeId, department, studentId, parentContact, classId } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400).json({ message: 'Please provide name, email, password, and role' });
      return;
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists with this email' });
      return;
    }

    // 1. Create corresponding profile document based on role
    let referenceId;
    let roleModel: 'Admin' | 'Teacher' | 'Student';

    if (role === 'admin') {
      const admin = await Admin.create({ name, email });
      referenceId = admin._id;
      roleModel = 'Admin';
    } else if (role === 'teacher') {
      if (!employeeId) {
        res.status(400).json({ message: 'Teacher profile requires an employee ID' });
        return;
      }
      const teacher = await Teacher.create({ name, email, employeeId, department });
      referenceId = teacher._id;
      roleModel = 'Teacher';
    } else if (role === 'student') {
      if (!studentId || !classId) {
        res.status(400).json({ message: 'Student profile requires a student ID and a class ID' });
        return;
      }
      // Verify class exists
      const classObj = await Class.findById(classId);
      if (!classObj) {
        res.status(400).json({ message: 'Invalid class ID. Class does not exist.' });
        return;
      }

      const student = await Student.create({
        name,
        email,
        studentId,
        parentContact,
        classId,
        attendanceRate: 100,
        avgScore: 0,
        attempts: 1,
        feesDueDays: 0,
        riskLevel: 'Low',
        counselStatus: 'Pending',
      });

      // Add student reference to Class list
      classObj.students.push(student._id as any);
      await classObj.save();

      referenceId = student._id;
      roleModel = 'Student';
    } else {
      res.status(400).json({ message: 'Invalid role type. Must be admin, teacher, or student.' });
      return;
    }

    // 2. Hash Password and Create User Account
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      email,
      passwordHash,
      role,
      referenceId,
      roleModel,
    });

    res.status(201).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token: generateToken(user._id.toString()),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Please provide email and password' });
      return;
    }

    // Find User
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      // Fetch profile details as well
      let profile = null;
      if (user.roleModel === 'Admin') {
        profile = await Admin.findById(user.referenceId);
      } else if (user.roleModel === 'Teacher') {
        profile = await Teacher.findById(user.referenceId);
      } else if (user.roleModel === 'Student') {
        profile = await Student.findById(user.referenceId);
      }

      res.json({
        _id: user._id,
        email: user.email,
        role: user.role,
        profile,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    let profile = null;
    if (req.user.roleModel === 'Admin') {
      profile = await Admin.findById(req.user.referenceId);
    } else if (req.user.roleModel === 'Teacher') {
      profile = await Teacher.findById(req.user.referenceId);
    } else if (req.user.roleModel === 'Student') {
      profile = await Student.findById(req.user.referenceId).populate('classId', 'name');
    }

    res.json({
      _id: req.user._id,
      email: req.user.email,
      role: req.user.role,
      profile,
    });
  } catch (error) {
    next(error);
  }
};
