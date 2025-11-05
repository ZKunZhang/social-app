/**
 * 验证路由参数是否为有效整数
 */
export const validateIdParam = (paramName) => {
  return (req, res, next) => {
    const paramValue = req.params[paramName];
    
    // 检查参数是否存在
    if (!paramValue) {
      return res.status(400).json({
        success: false,
        message: `${paramName} parameter is required`
      });
    }

    // 验证是否为有效整数
    const id = parseInt(paramValue, 10);
    if (isNaN(id) || id <= 0 || id.toString() !== paramValue) {
      return res.status(400).json({
        success: false,
        message: `${paramName} must be a valid positive integer`
      });
    }

    // 将验证后的 ID 存储到 req.params 中
    req.params[paramName] = id;
    next();
  };
};

/**
 * 验证 userId 参数
 */
export const validateUserId = validateIdParam('userId');

/**
 * 验证 postId 参数
 */
export const validatePostId = validateIdParam('postId');

