import pool from '../config/database.js';
import { safeJsonParse } from '../utils/jsonHelper.js';
import { validatePagination } from '../utils/pagination.js';

// 创建帖子
export const createPost = async (req, res) => {
  try {
    const { content, images } = req.body;
    const userId = req.user.userId;

    // 验证内容
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Content is required and must be a non-empty string'
      });
    }

    // 验证内容长度（5000字符限制）
    const trimmedContent = content.trim();
    if (trimmedContent.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Content must be 5000 characters or less'
      });
    }

    // 验证图片数组
    let validImages = [];
    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({
          success: false,
          message: 'Images must be an array'
        });
      }

      // 限制最多9张图片
      if (images.length > 9) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 9 images allowed per post'
        });
      }

      // 验证每个图片 URL 格式
      const urlPattern = /^https?:\/\/.+/i;
      for (const imageUrl of images) {
        if (typeof imageUrl !== 'string' || !urlPattern.test(imageUrl)) {
          return res.status(400).json({
            success: false,
            message: `Invalid image URL format: ${imageUrl}`
          });
        }
      }

      validImages = images;
    }

    // 插入帖子
    const [result] = await pool.query(
      'INSERT INTO posts (user_id, content, images) VALUES (?, ?, ?)',
      [userId, trimmedContent, JSON.stringify(validImages)]
    );

    // 获取创建的帖子
    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       WHERE p.id = ?`,
      [result.insertId]
    );

    const post = posts[0];
    post.images = safeJsonParse(post.images, []);

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取帖子流（只显示互相关注用户的帖子）
export const getFeed = async (req, res) => {
  try {
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);
    const userId = req.user.userId;

    // 查询自己的帖子和互相关注用户的帖子
    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url,
              op.content as original_content, op.images as original_images,
              ou.username as original_username, ou.avatar_url as original_avatar
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       LEFT JOIN posts op ON p.original_post_id = op.id
       LEFT JOIN users ou ON op.user_id = ou.id
       WHERE p.user_id = ? OR (
         EXISTS (SELECT 1 FROM follows f1 WHERE f1.follower_id = ? AND f1.following_id = p.user_id)
         AND EXISTS (SELECT 1 FROM follows f2 WHERE f2.follower_id = p.user_id AND f2.following_id = ?)
       )
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, userId, userId, limit, offset]
    );

    // 解析JSON字段
    posts.forEach(post => {
      post.images = safeJsonParse(post.images, []);
      if (post.original_images) {
        post.original_images = safeJsonParse(post.original_images, []);
      }
    });

    // 计算总数
    const [totalResult] = await pool.query(
      `SELECT COUNT(*) as total
       FROM posts p
       WHERE p.user_id = ? OR (
         EXISTS (SELECT 1 FROM follows f1 WHERE f1.follower_id = ? AND f1.following_id = p.user_id)
         AND EXISTS (SELECT 1 FROM follows f2 WHERE f2.follower_id = p.user_id AND f2.following_id = ?)
       )`,
      [userId, userId, userId]
    );

    res.json({
      success: true,
      posts,
      total: totalResult[0].total,
      page,
      limit
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取用户帖子列表
export const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);
    const currentUserId = req.user.userId;

    // 检查是否是管理员
    const [currentUser] = await pool.query(
      'SELECT role FROM users WHERE id = ?',
      [currentUserId]
    );
    const isAdmin = currentUser.length > 0 && currentUser[0].role === 'admin';

    // 检查是否有权限查看（自己、互相关注或管理员）
    if (parseInt(userId) !== currentUserId && !isAdmin) {
      const [mutual] = await pool.query(
        `SELECT *
         FROM follows f1
         INNER JOIN follows f2 ON f1.following_id = f2.follower_id
         WHERE f1.follower_id = ? AND f1.following_id = ?
         AND f2.follower_id = ? AND f2.following_id = ?`,
        [currentUserId, userId, userId, currentUserId]
      );

      if (mutual.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You need to be mutually following to view posts'
        });
      }
    }

    // 查询用户的帖子
    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url,
              op.content as original_content, op.images as original_images,
              ou.username as original_username, ou.avatar_url as original_avatar
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       LEFT JOIN posts op ON p.original_post_id = op.id
       LEFT JOIN users ou ON op.user_id = ou.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    // 解析JSON字段
    posts.forEach(post => {
      post.images = safeJsonParse(post.images, []);
      if (post.original_images) {
        post.original_images = safeJsonParse(post.original_images, []);
      }
    });

    // 计算总数
    const [totalResult] = await pool.query(
      'SELECT COUNT(*) as total FROM posts WHERE user_id = ?',
      [userId]
    );

    res.json({
      success: true,
      posts,
      total: totalResult[0].total
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取单个帖子详情
export const getPostById = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.userId;

    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url,
              op.content as original_content, op.images as original_images,
              ou.username as original_username, ou.avatar_url as original_avatar
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       LEFT JOIN posts op ON p.original_post_id = op.id
       LEFT JOIN users ou ON op.user_id = ou.id
       WHERE p.id = ?`,
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const post = posts[0];

    // 检查是否有权限查看（自己或互相关注）
    if (post.user_id !== userId) {
      const [mutual] = await pool.query(
        `SELECT *
         FROM follows f1
         INNER JOIN follows f2 ON f1.following_id = f2.follower_id
         WHERE f1.follower_id = ? AND f1.following_id = ?
         AND f2.follower_id = ? AND f2.following_id = ?`,
        [userId, post.user_id, post.user_id, userId]
      );

      if (mutual.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You need to be mutually following to view this post'
        });
      }
    }

    // 解析JSON字段
    post.images = safeJsonParse(post.images, []);
    if (post.original_images) {
      post.original_images = safeJsonParse(post.original_images, []);
    }

    res.json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get post by id error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 删除帖子
export const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.userId;

    // 检查帖子是否存在且属于当前用户
    const [posts] = await pool.query(
      'SELECT * FROM posts WHERE id = ? AND user_id = ?',
      [postId, userId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found or you do not have permission to delete'
      });
    }

    // 删除帖子
    await pool.query('DELETE FROM posts WHERE id = ?', [postId]);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 转发帖子
export const repostPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content = '' } = req.body;
    const userId = req.user.userId;
    const MAX_REPOST_DEPTH = 3; // 最大转发深度

    // 检查原帖是否存在
    const [originalPosts] = await pool.query(
      'SELECT * FROM posts WHERE id = ?',
      [postId]
    );

    if (originalPosts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Original post not found'
      });
    }

    const originalPost = originalPosts[0];

    // 检查转发深度：不允许转发已转发的帖子（防止无限递归）
    if (originalPost.is_repost) {
      return res.status(400).json({
        success: false,
        message: 'Cannot repost a reposted post'
      });
    }

    // 检查转发深度：计算转发链深度
    let currentPost = originalPost;
    let depth = 0;
    while (currentPost.original_post_id && depth < MAX_REPOST_DEPTH) {
      depth++;
      const [parentPosts] = await pool.query(
        'SELECT * FROM posts WHERE id = ?',
        [currentPost.original_post_id]
      );
      if (parentPosts.length === 0) break;
      currentPost = parentPosts[0];
    }

    if (depth >= MAX_REPOST_DEPTH) {
      return res.status(400).json({
        success: false,
        message: `Maximum repost depth of ${MAX_REPOST_DEPTH} reached`
      });
    }

    // 验证转发内容长度
    if (content && content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Repost content must be 5000 characters or less'
      });
    }

    // 检查是否与原帖作者互相关注
    if (originalPost.user_id !== userId) {
      const [mutual] = await pool.query(
        `SELECT *
         FROM follows f1
         INNER JOIN follows f2 ON f1.following_id = f2.follower_id
         WHERE f1.follower_id = ? AND f1.following_id = ?
         AND f2.follower_id = ? AND f2.following_id = ?`,
        [userId, originalPost.user_id, originalPost.user_id, userId]
      );

      if (mutual.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You need to be mutually following to repost'
        });
      }
    }

    // 创建转发帖子
    const [result] = await pool.query(
      'INSERT INTO posts (user_id, content, images, original_post_id, is_repost) VALUES (?, ?, ?, ?, ?)',
      [userId, content.trim(), JSON.stringify([]), postId, true]
    );

    // 获取创建的转发帖子
    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url,
              op.content as original_content, op.images as original_images,
              ou.username as original_username, ou.avatar_url as original_avatar
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       LEFT JOIN posts op ON p.original_post_id = op.id
       LEFT JOIN users ou ON op.user_id = ou.id
       WHERE p.id = ?`,
      [result.insertId]
    );

    const post = posts[0];
    post.images = safeJsonParse(post.images, []);
    post.original_images = safeJsonParse(post.original_images, []);

    res.status(201).json({
      success: true,
      message: 'Post reposted successfully',
      post
    });
  } catch (error) {
    console.error('Repost error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 上传图片
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    res.json({
      success: true,
      url: imageUrl
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
