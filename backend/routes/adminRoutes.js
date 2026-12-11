import express from 'express';
import {
  getUsers,
  toggleUserStatus,
  getStats,
} from '../controllers/adminController.js';
import { verifyToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(verifyToken, authorizeRoles('admin'));

router.get('/users', getUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/stats', getStats);

export default router;
