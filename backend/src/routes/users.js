import express from 'express';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { validateUserId } from '../middleware/validateParams.js';
import {
  getCurrentUser,
  updateUser,
  getUsers,
  getUserById,
  getFollowing,
  getFollowers,
  getMutualFollows
} from '../controllers/userController.js';
import { getUserPosts } from '../controllers/postController.js';

const router = express.Router();

// 获取当前用户信息（必须在 /:userId 之前，避免路由冲突）
router.get('/me', authenticateToken, getCurrentUser);

// 更新用户信息（必须在 /:userId 之前，避免路由冲突）
router.put('/me', authenticateToken, updateUser);

// 获取用户列表
router.get('/', optionalAuth, getUsers);

// 获取指定用户信息（注意：路由顺序很重要，/:userId 必须在 /me 之后）
router.get('/:userId', optionalAuth, validateUserId, getUserById);

// 获取关注列表
router.get('/:userId/following', validateUserId, getFollowing);

// 获取粉丝列表
router.get('/:userId/followers', validateUserId, getFollowers);

// 获取互相关注列表
router.get('/:userId/mutual-follows', authenticateToken, validateUserId, getMutualFollows);

// 获取用户帖子列表
router.get('/:userId/posts', authenticateToken, validateUserId, getUserPosts);

export default router;
