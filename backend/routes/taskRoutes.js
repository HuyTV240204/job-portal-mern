import express from 'express';
import {
  getTasksByJob,
  getMyCandidateTasks,
  getRecruiterTasks,
  createTask,
  submitTask,
  gradeSubmission,
} from '../controllers/taskController.js';
import { verifyToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/my-tasks', verifyToken, authorizeRoles('candidate'), getMyCandidateTasks);
router.get('/recruiter', verifyToken, authorizeRoles('recruiter'), getRecruiterTasks);
router.get('/job/:jobId', verifyToken, getTasksByJob);
router.post('/job/:jobId', verifyToken, authorizeRoles('recruiter'), createTask);
router.post('/:taskId/submit', verifyToken, authorizeRoles('candidate'), submitTask);
router.put(
  '/:taskId/grade/:submissionId',
  verifyToken,
  authorizeRoles('recruiter', 'admin'),
  gradeSubmission
);

export default router;
