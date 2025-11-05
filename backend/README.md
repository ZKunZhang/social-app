# 社交应用后端 API

基于 Express + MySQL 的社交应用后端服务。

## 功能特性

- 用户注册/登录（JWT认证）
- 用户关注系统（双向关注机制）
- 帖子发布、查看、删除
- 图片上传
- 帖子转发
- 互相关注用户的帖子流

## 技术栈

- Node.js
- Express.js
- MySQL 8.0+
- JWT认证
- bcryptjs密码加密
- multer文件上传

## 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env` 文件并修改数据库配置：

```bash
cp .env .env.local
```

修改 `.env` 中的配置：

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=social_app

# JWT配置
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### 3. 初始化数据库

使用 MySQL 客户端或命令行工具执行：

```bash
mysql -u root -p < database.sql
```

或者登录 MySQL 后执行：

```sql
source database.sql
```

### 4. 启动服务

开发模式（自动重启）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

服务将运行在 `http://localhost:3000`

## API 接口文档

### 认证接口

#### 注册
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

#### 登录
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### 用户接口

所有用户接口都需要在请求头中携带 JWT Token：
```
Authorization: Bearer <token>
```

#### 获取当前用户信息
```
GET /api/users/me
```

#### 更新用户信息
```
PUT /api/users/me
Content-Type: application/json

{
  "username": "newusername",
  "bio": "My bio",
  "avatar_url": "https://example.com/avatar.jpg"
}
```

#### 获取用户列表
```
GET /api/users?page=1&limit=20&search=keyword
```

#### 获取指定用户信息
```
GET /api/users/:userId
```

#### 获取关注列表
```
GET /api/users/:userId/following?page=1&limit=20
```

#### 获取粉丝列表
```
GET /api/users/:userId/followers?page=1&limit=20
```

#### 获取互相关注列表
```
GET /api/users/:userId/mutual-follows?page=1&limit=20
```

#### 获取用户帖子列表
```
GET /api/users/:userId/posts?page=1&limit=20
```

### 关注接口

#### 关注用户
```
POST /api/follow/:userId
```

#### 取消关注
```
DELETE /api/follow/:userId
```

### 帖子接口

#### 创建帖子
```
POST /api/posts
Content-Type: application/json

{
  "content": "This is my post",
  "images": [
    "/uploads/image1.jpg",
    "/uploads/image2.jpg"
  ]
}
```

#### 获取帖子流（互相关注用户的帖子）
```
GET /api/posts/feed?page=1&limit=20
```

#### 获取单个帖子详情
```
GET /api/posts/:postId
```

#### 删除帖子
```
DELETE /api/posts/:postId
```

#### 转发帖子
```
POST /api/posts/:postId/repost
Content-Type: application/json

{
  "content": "My comment on this repost"
}
```

#### 上传图片
```
POST /api/posts/upload
Content-Type: multipart/form-data

Form Data:
- image: [file]
```

### 健康检查
```
GET /api/health
```

## 项目结构

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # 数据库配置
│   ├── controllers/
│   │   ├── authController.js    # 认证控制器
│   │   ├── userController.js    # 用户控制器
│   │   ├── followController.js  # 关注控制器
│   │   └── postController.js    # 帖子控制器
│   ├── middleware/
│   │   ├── auth.js              # JWT认证中间件
│   │   └── upload.js            # 文件上传中间件
│   └── routes/
│       ├── auth.js              # 认证路由
│       ├── users.js             # 用户路由
│       ├── follow.js            # 关注路由
│       └── posts.js             # 帖子路由
├── uploads/                     # 上传文件目录
├── database.sql                 # 数据库初始化脚本
├── .env                         # 环境变量配置
├── .gitignore
├── package.json
└── server.js                    # 服务器入口文件
```

## 开发说明

### 数据库设计

- `users` - 用户表
- `follows` - 关注关系表
- `posts` - 帖子表
- `likes` - 点赞表（可选）
- `comments` - 评论表（可选）

### 核心业务逻辑

**互相关注机制**：
- 用户A关注用户B后，需要用户B也关注用户A，双方才能看到彼此的帖子
- 帖子流只显示互相关注用户的帖子

**权限控制**：
- 所有需要认证的接口都通过 JWT Token 验证
- 用户只能删除自己的帖子
- 只有互相关注的用户才能查看对方的帖子

## 注意事项

1. 请及时修改 `.env` 中的 `JWT_SECRET` 为安全的随机字符串
2. 生产环境请使用更强的数据库密码
3. 建议配置 HTTPS
4. 图片上传限制为5MB，支持 jpg/png/gif 格式
5. 可以根据需要调整文件上传路径和大小限制

## 后续优化建议

- [ ] 添加 Redis 缓存
- [ ] 实现点赞和评论功能
- [ ] 添加实时通知（WebSocket）
- [ ] 图片压缩和CDN存储
- [ ] API 接口限流
- [ ] 添加单元测试和集成测试
- [ ] Docker 容器化部署
