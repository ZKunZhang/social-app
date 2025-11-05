import pool from '../config/database.js';
import { safeJsonParse } from '../utils/jsonHelper.js';

// 获取所有用户列表（管理员）
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, username, email, avatar_url, bio, role, created_at FROM users';
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const values = [];

    if (search) {
      query += ' WHERE username LIKE ? OR email LIKE ?';
      countQuery += ' WHERE username LIKE ? OR email LIKE ?';
      values.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(parseInt(limit), parseInt(offset));

    const [users] = await pool.query(query, values);
    const [totalResult] = await pool.query(
      countQuery,
      search ? [`%${search}%`, `%${search}%`] : []
    );

    res.json({
      success: true,
      users,
      total: totalResult[0].total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取所有帖子列表（管理员）
export const getAllPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [posts] = await pool.query(
      `SELECT p.*, u.username, u.avatar_url,
              op.content as original_content, op.images as original_images,
              ou.username as original_username, ou.avatar_url as original_avatar
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       LEFT JOIN posts op ON p.original_post_id = op.id
       LEFT JOIN users ou ON op.user_id = ou.id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );

    // 解析JSON字段
    posts.forEach(post => {
      post.images = safeJsonParse(post.images, []);
      if (post.original_images) {
        post.original_images = safeJsonParse(post.original_images, []);
      }
    });

    // 计算总数
    const [totalResult] = await pool.query('SELECT COUNT(*) as total FROM posts');

    res.json({
      success: true,
      posts,
      total: totalResult[0].total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 删除用户（管理员）
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // 不能删除自己
    if (parseInt(userId) === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete yourself'
      });
    }

    // 检查用户是否存在
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [userId]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // 删除用户（级联删除相关数据）
    await pool.query('DELETE FROM users WHERE id = ?', [userId]);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 删除帖子（管理员）
export const deletePostAdmin = async (req, res) => {
  try {
    const { postId } = req.params;

    // 检查帖子是否存在
    const [posts] = await pool.query('SELECT id FROM posts WHERE id = ?', [postId]);

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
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

// 获取统计信息（管理员）
export const getStats = async (req, res) => {
  try {
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [postCount] = await pool.query('SELECT COUNT(*) as count FROM posts');
    const [followCount] = await pool.query('SELECT COUNT(*) as count FROM follows');

    // 获取最近7天的新增用户数
    const [recentUsers] = await pool.query(
      'SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) GROUP BY DATE(created_at) ORDER BY date'
    );

    // 获取最近7天的新增帖子数
    const [recentPosts] = await pool.query(
      'SELECT DATE(created_at) as date, COUNT(*) as count FROM posts WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) GROUP BY DATE(created_at) ORDER BY date'
    );

    res.json({
      success: true,
      stats: {
        totalUsers: userCount[0].count,
        totalPosts: postCount[0].count,
        totalFollows: followCount[0].count,
        recentUsers,
        recentPosts
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
