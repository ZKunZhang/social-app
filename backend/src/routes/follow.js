import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validateUserId } from '../middleware/validateParams.js';
import { followUser, unfollowUser } from '../controllers/followController.js';

const router = express.Router();

// 关注用户
router.post('/:userId', authenticateToken, validateUserId, followUser);

// 取消关注
router.delete('/:userId', authenticateToken, validateUserId, unfollowUser);

export default router;
