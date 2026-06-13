import express from 'express';
import { predictDropoutRisk, getPredictionHistory } from '../controllers/predictionController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = express.Router();

// Endpoint to run predictions (protect middleware ensures token is present)
router.post('/predict', protect, predictDropoutRisk);

// Get student prediction history logs
router.get('/history/:studentId', protect, getPredictionHistory);

export default router;
