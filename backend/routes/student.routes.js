import express from 'express';
import { getStudents, createStudent, updateStudentStatus, deleteStudent } from '../controllers/student.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getStudents).post(protect, createStudent);
router.route('/:id').put(protect, updateStudentStatus).delete(protect, deleteStudent);

export default router;
