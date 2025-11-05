import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 测试数据库连接
export const testConnection = async () => {
  let retries = 3;
  let delay = 1000; // 初始延迟1秒

  while (retries > 0) {
    try {
      const connection = await pool.getConnection();
      console.log('✅ Database connected successfully');
      connection.release();
      return true;
    } catch (error) {
      retries--;
      if (retries === 0) {
        console.error('❌ Database connection failed after 3 retries');
        console.error('Error:', error.message);
        throw error; // 抛出错误以便上层处理
      } else {
        console.warn(`⚠️  Database connection failed, retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // 指数退避
      }
    }
  }
};

export default pool;
