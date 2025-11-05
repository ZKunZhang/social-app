import pool from '../config/database.js';

// 关注用户
export const followUser = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { userId } = req.params;
    const followerId = req.user.userId;

    // 不能关注自己
    if (userId === followerId) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself'
      });
    }

    // 检查目标用户是否存在
    const [targetUser] = await connection.query(
      'SELECT id FROM users WHERE id = ?',
      [userId]
    );

    if (targetUser.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // 检查是否已经关注（在事务中检查，防止并发问题）
    const [existing] = await connection.query(
      'SELECT * FROM follows WHERE follower_id = ? AND following_id = ? FOR UPDATE',
      [followerId, userId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Already following this user'
      });
    }

    // 创建关注关系
    await connection.query(
      'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
      [followerId, userId]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Successfully followed user'
    });
  } catch (error) {
    await connection.rollback();
    console.error('Follow user error:', error);
    
    // 处理重复键错误（虽然已经检查，但并发情况下仍可能发生）
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Already following this user'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  } finally {
    connection.release();
  }
};

// 取消关注
export const unfollowUser = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { userId } = req.params;
    const followerId = req.user.userId;

    // 检查是否存在关注关系（在事务中检查，防止并发问题）
    const [existing] = await connection.query(
      'SELECT * FROM follows WHERE follower_id = ? AND following_id = ? FOR UPDATE',
      [followerId, userId]
    );

    if (existing.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Not following this user'
      });
    }

    // 删除关注关系
    await connection.query(
      'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
      [followerId, userId]
    );

    await connection.commit();

    res.json({
      success: true,
      message: 'Successfully unfollowed user'
    });
  } catch (error) {
    await connection.rollback();
    console.error('Unfollow user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  } finally {
    connection.release();
  }
};
