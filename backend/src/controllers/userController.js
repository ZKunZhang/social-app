import pool from '../config/database.js';
import { validatePagination } from '../utils/pagination.js';

// 获取当前用户信息
export const getCurrentUser = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, email, avatar_url, bio, created_at FROM users WHERE id = ?',
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 更新用户信息
export const updateUser = async (req, res) => {
  try {
    const { username, bio, avatar_url } = req.body;
    
    // 允许更新的字段白名单（防止 SQL 注入）
    const allowedFields = ['username', 'bio', 'avatar_url'];
    const updates = [];
    const values = [];

    if (username !== undefined) {
      // 验证用户名格式
      if (typeof username !== 'string' || username.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Username must be a non-empty string'
        });
      }

      // 检查用户名长度
      if (username.length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Username must be 50 characters or less'
        });
      }

      // 检查用户名是否被占用
      const [existing] = await pool.query(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [username, req.user.userId]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken'
        });
      }

      updates.push('username = ?');
      values.push(username.trim());
    }

    if (bio !== undefined) {
      // 验证 bio 类型和长度
      if (bio !== null && typeof bio !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Bio must be a string or null'
        });
      }

      if (bio && bio.length > 500) {
        return res.status(400).json({
          success: false,
          message: 'Bio must be 500 characters or less'
        });
      }

      updates.push('bio = ?');
      values.push(bio);
    }

    if (avatar_url !== undefined) {
      // 验证 avatar_url 类型和长度
      if (avatar_url !== null && typeof avatar_url !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Avatar URL must be a string or null'
        });
      }

      if (avatar_url && avatar_url.length > 255) {
        return res.status(400).json({
          success: false,
          message: 'Avatar URL must be 255 characters or less'
        });
      }

      updates.push('avatar_url = ?');
      values.push(avatar_url);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(req.user.userId);

    // 使用白名单验证的列名构建 SQL（虽然已经是硬编码，但更安全）
    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // 获取更新后的用户信息
    const [users] = await pool.query(
      'SELECT id, username, email, avatar_url, bio, created_at FROM users WHERE id = ?',
      [req.user.userId]
    );

    res.json({
      success: true,
      message: 'User updated successfully',
      user: users[0]
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取用户列表
export const getUsers = async (req, res) => {
  try {
    const { search = '' } = req.query;
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);
    const currentUserId = req.user?.userId; // 当前登录用户ID

    let query = 'SELECT id, username, email, avatar_url, bio, created_at FROM users';
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const queryValues = [];
    const countValues = [];

    if (search) {
      const searchPattern = `%${search}%`;
      query += ' WHERE username LIKE ? OR email LIKE ?';
      countQuery += ' WHERE username LIKE ? OR email LIKE ?';
      queryValues.push(searchPattern, searchPattern);
      countValues.push(searchPattern, searchPattern);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    queryValues.push(limit, offset);

    const [users] = await pool.query(query, queryValues);
    const [totalResult] = await pool.query(countQuery, countValues);

    // 如果用户已登录，批量获取关注状态
    if (currentUserId && users.length > 0) {
      const userIds = users.map(user => user.id);

      // 批量查询当前用户关注的用户
      const [followingList] = await pool.query(
        'SELECT following_id FROM follows WHERE follower_id = ? AND following_id IN (?)',
        [currentUserId, userIds]
      );
      const followingSet = new Set(followingList.map(f => f.following_id));

      // 批量查询关注当前用户的用户
      const [followersList] = await pool.query(
        'SELECT follower_id FROM follows WHERE following_id = ? AND follower_id IN (?)',
        [currentUserId, userIds]
      );
      const followersSet = new Set(followersList.map(f => f.follower_id));

      // 为每个用户设置关注状态
      users.forEach(user => {
        if (user.id === currentUserId) {
          user.followStatus = 'self';
        } else {
          const isFollowing = followingSet.has(user.id);
          const isFollower = followersSet.has(user.id);

          if (isFollowing && isFollower) {
            user.followStatus = 'mutual';
          } else if (isFollowing) {
            user.followStatus = 'following';
          } else if (isFollower) {
            user.followStatus = 'followed_by';
          } else {
            user.followStatus = 'none';
          }
        }
      });
    } else {
      // 未登录用户，所有状态为none
      users.forEach(user => {
        user.followStatus = 'none';
      });
    }

    res.json({
      success: true,
      users,
      total: totalResult[0].total,
      page,
      limit
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取指定用户信息
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 防止路由冲突：如果 userId 是 "me"，应该使用 /me 端点
    if (userId === 'me') {
      return res.status(400).json({
        success: false,
        message: 'Please use /api/users/me endpoint to get current user information'
      });
    }

    const [users] = await pool.query(
      'SELECT id, username, email, avatar_url, bio, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // 获取关注状态
    let followStatus = 'none';
    if (req.user) {
      const [following] = await pool.query(
        'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
        [req.user.userId, userId]
      );

      const [followedBy] = await pool.query(
        'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
        [userId, req.user.userId]
      );

      if (following.length > 0 && followedBy.length > 0) {
        followStatus = 'mutual';
      } else if (following.length > 0) {
        followStatus = 'following';
      } else if (followedBy.length > 0) {
        followStatus = 'followed_by';
      }
    }

    res.json({
      success: true,
      user: users[0],
      followStatus
    });
  } catch (error) {
    console.error('Get user by id error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取关注列表
export const getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);

    const [users] = await pool.query(
      `SELECT u.id, u.username, u.email, u.avatar_url, u.bio
       FROM users u
       INNER JOIN follows f ON u.id = f.following_id
       WHERE f.follower_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    const [totalResult] = await pool.query(
      'SELECT COUNT(*) as total FROM follows WHERE follower_id = ?',
      [userId]
    );

    res.json({
      success: true,
      users,
      total: totalResult[0].total
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取粉丝列表
export const getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);

    const [users] = await pool.query(
      `SELECT u.id, u.username, u.email, u.avatar_url, u.bio
       FROM users u
       INNER JOIN follows f ON u.id = f.follower_id
       WHERE f.following_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    const [totalResult] = await pool.query(
      'SELECT COUNT(*) as total FROM follows WHERE following_id = ?',
      [userId]
    );

    res.json({
      success: true,
      users,
      total: totalResult[0].total
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// 获取互相关注列表
export const getMutualFollows = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page, limit, offset } = validatePagination(req.query.page, req.query.limit);

    // 查询互相关注的用户
    const [users] = await pool.query(
      `SELECT u.id, u.username, u.email, u.avatar_url, u.bio
       FROM users u
       INNER JOIN follows f1 ON u.id = f1.following_id
       INNER JOIN follows f2 ON u.id = f2.follower_id
       WHERE f1.follower_id = ? AND f2.following_id = ?
       ORDER BY f1.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, userId, limit, offset]
    );

    // 计算总数
    const [totalResult] = await pool.query(
      `SELECT COUNT(*) as total
       FROM follows f1
       INNER JOIN follows f2 ON f1.following_id = f2.follower_id
       WHERE f1.follower_id = ? AND f2.following_id = ?`,
      [userId, userId]
    );

    res.json({
      success: true,
      users,
      total: totalResult[0].total
    });
  } catch (error) {
    console.error('Get mutual follows error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
