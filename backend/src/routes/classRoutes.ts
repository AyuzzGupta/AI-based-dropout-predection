import express from 'express';
import {
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  recordClassAttendance,
  getClassAttendance,
} from '../controllers/classController.ts';
import { protect } from '../middleware/authMiddleware.ts';
import { authorize } from '../middleware/roleMiddleware.ts';

const router = express.Router();

// Retrieve all classes
router.get('/', protect, getClasses);

// Record & retrieve attendance for a class
router.post('/:id/attendance', protect, authorize('admin', 'teacher'), recordClassAttendance);
router.get('/:id/attendance', protect, authorize('admin', 'teacher'), getClassAttendance);

// Create, Update, Delete classes (Restricted to admin only)
router.post('/', protect, authorize('admin'), createClass);
router.put('/:id', protect, authorize('admin'), updateClass);
router.delete('/:id', protect, authorize('admin'), deleteClass);

export default router;
