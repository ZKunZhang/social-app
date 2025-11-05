import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import { validatePostId } from '../middleware/validateParams.js';
import {
  createPost,
  getFeed,
  getUserPosts,
  getPostById,
  deletePost,
  repostPost,
  uploadImage
} from '../controllers/postController.js';

const router = express.Router();

// 创建帖子
router.post('/', authenticateToken, createPost);

// 获取帖子流
router.get('/feed', authenticateToken, getFeed);

// 上传图片
router.post('/upload', authenticateToken, upload.single('image'), uploadImage);

// 获取单个帖子详情
router.get('/:postId', authenticateToken, validatePostId, getPostById);

// 删除帖子
router.delete('/:postId', authenticateToken, validatePostId, deletePost);

// 转发帖子
router.post('/:postId/repost', authenticateToken, validatePostId, repostPost);

export default router;
