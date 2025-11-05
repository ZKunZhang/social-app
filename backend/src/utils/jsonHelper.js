/**
 * 安全地解析 JSON 字符串
 * @param {string} jsonString - 要解析的 JSON 字符串
 * @param {any} defaultValue - 解析失败时的默认值
 * @returns {any} 解析后的对象或默认值
 */
export const safeJsonParse = (jsonString, defaultValue = []) => {
  if (!jsonString || typeof jsonString !== 'string') {
    return defaultValue;
  }

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.warn('JSON parse error:', error.message, 'Using default value');
    return defaultValue;
  }
};

