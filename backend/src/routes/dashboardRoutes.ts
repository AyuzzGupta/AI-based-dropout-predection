import express from 'express';
import { getDashboardSummary } from '../controllers/dashboardController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = express.Router();

// Retrieve dashboard summary stats (filters content inside by role)
router.get('/summary', protect, getDashboardSummary);

export default router;
