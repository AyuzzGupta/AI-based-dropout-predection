import express from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  recordStudentGrade,
} from '../controllers/studentController.ts';
import { protect } from '../middleware/authMiddleware.ts';
import { authorize } from '../middleware/roleMiddleware.ts';

const router = express.Router();

// Retrieve all students
router.get('/', protect, getStudents);

// Retrieve details for a single student
router.get('/:id', protect, getStudentById);

// Create a new student (Admin & Teacher only)
router.post('/', protect, authorize('admin', 'teacher'), createStudent);

// Update student details (Admin & Teacher only)
router.put('/:id', protect, authorize('admin', 'teacher'), updateStudent);

// Record grades for a student (Admin & Teacher only)
router.post('/:id/grades', protect, authorize('admin', 'teacher'), recordStudentGrade);

// Delete student (Admin only)
router.delete('/:id', protect, authorize('admin'), deleteStudent);

export default router;
