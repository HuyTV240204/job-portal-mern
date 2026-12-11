import express from 'express';
import {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { verifyToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getJobs);
router.get('/my-jobs', verifyToken, authorizeRoles('recruiter'), getMyJobs);
router.get('/:id', getJobById);
router.post('/', verifyToken, authorizeRoles('recruiter'), createJob);
router.put('/:id', verifyToken, authorizeRoles('recruiter', 'admin'), updateJob);
router.delete('/:id', verifyToken, authorizeRoles('recruiter', 'admin'), deleteJob);

export default router;
