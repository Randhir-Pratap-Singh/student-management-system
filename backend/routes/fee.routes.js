import express from 'express';
import { getFees, addFee, deleteFee } from '../controllers/fee.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getFees).post(protect, addFee);
router.route('/:id').delete(protect, deleteFee);

export default router;
