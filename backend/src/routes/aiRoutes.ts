import express from 'express';
import { getCounselingTips } from '../controllers/aiController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = express.Router();

// Chatbot counseling endpoint (requires JWT protect token)
router.post('/counsel', protect, getCounselingTips);

export default router;
