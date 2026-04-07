import express from 'express';
import { generateSchedule } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/schedule').get(protect, generateSchedule);

export default router;
