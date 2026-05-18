import express from 'express';
import protect from '../middleware/authMiddleware.js';
import { getRecommendation } from '../controllers/aiController.js';

const router = express.Router();

router.post('/recommend', protect, getRecommendation);

export default router;