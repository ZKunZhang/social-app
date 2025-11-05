/**
 * 验证和规范化分页参数
 * @param {any} page - 页码参数
 * @param {any} limit - 每页数量参数
 * @param {number} maxLimit - 最大每页数量限制
 * @returns {{page: number, limit: number, offset: number}} 规范化的分页参数
 */
export const validatePagination = (page, limit, maxLimit = 100) => {
  // 验证和规范化页码
  let validPage = parseInt(page);
  if (isNaN(validPage) || validPage < 1) {
    validPage = 1;
  }

  // 验证和规范化每页数量
  let validLimit = parseInt(limit);
  if (isNaN(validLimit) || validLimit < 1) {
    validLimit = 20;
  }
  // 限制最大数量以防止 DoS 攻击
  if (validLimit > maxLimit) {
    validLimit = maxLimit;
  }

  const offset = (validPage - 1) * validLimit;

  return {
    page: validPage,
    limit: validLimit,
    offset
  };
};

