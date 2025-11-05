import express from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import {
  getAllUsers,
  getAllPosts,
  deleteUser,
  deletePostAdmin,
  getStats
} from '../controllers/adminController.js';

const router = express.Router();

// 所有管理员路由都需要认证和管理员权限
router.use(authenticateToken);
router.use(requireAdmin);

// 获取统计信息
router.get('/stats', getStats);

// 获取所有用户列表
router.get('/users', getAllUsers);

// 删除用户
router.delete('/users/:userId', deleteUser);

// 获取所有帖子列表
router.get('/posts', getAllPosts);

// 删除帖子
router.delete('/posts/:postId', deletePostAdmin);

export default router;
