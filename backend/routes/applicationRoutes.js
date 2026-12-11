import express from 'express';
import {
  applyJob,
  getMyApplications,
  getJobApplications,
  evaluateApplication,
} from '../controllers/applicationController.js';
import { verifyToken, authorizeRoles } from '../middlewares/authMiddleware.js';
import { uploadCV } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get(
  '/my-applications',
  verifyToken,
  authorizeRoles('candidate'),
  getMyApplications
);
router.get(
  '/job/:jobId',
  verifyToken,
  authorizeRoles('recruiter', 'admin'),
  getJobApplications
);
router.post(
  '/:jobId',
  verifyToken,
  authorizeRoles('candidate'),
  uploadCV.single('cv'),
  applyJob
);
router.put(
  '/:id/evaluate',
  verifyToken,
  authorizeRoles('recruiter', 'admin'),
  evaluateApplication
);

export default router;
