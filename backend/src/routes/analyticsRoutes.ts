import express from 'express';
import { getAnalytics } from '../controllers/analyticsController.ts';
import { protect } from '../middleware/authMiddleware.ts';
import { authorize } from '../middleware/roleMiddleware.ts';

const router = express.Router();

// Retrieve analytics dataset (Admin and Teacher only)
router.get('/', protect, authorize('admin', 'teacher'), getAnalytics);

export default router;
