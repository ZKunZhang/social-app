# 社交应用前端

基于 Vue 3 + TypeScript + Element Plus 的社交应用前端项目。

## 功能特性

- 用户注册/登录
- 帖子发布、查看、转发、删除
- 图片上传
- 用户关注/取消关注
- 互相关注用户的帖子流
- 用户列表和搜索
- 个人主页
- 个人设置

## 技术栈

- Vue 3 (Composition API)
- TypeScript
- Vite
- Element Plus (UI 组件库)
- Pinia (状态管理)
- Vue Router (路由)
- Axios (HTTP 客户端)

## 项目结构

```
frontend/
├── src/
│   ├── api/              # API 接口
│   │   ├── request.ts    # Axios 配置
│   │   ├── auth.ts       # 认证接口
│   │   ├── user.ts       # 用户接口
│   │   ├── follow.ts     # 关注接口
│   │   └── post.ts       # 帖子接口
│   ├── components/       # 组件
│   │   ├── PostCard.vue          # 帖子卡片
│   │   ├── PostCreate.vue        # 发帖组件
│   │   ├── UserCard.vue          # 用户卡片
│   │   └── FollowButton.vue      # 关注按钮
│   ├── views/            # 页面
│   │   ├── LoginView.vue         # 登录页
│   │   ├── RegisterView.vue      # 注册页
│   │   ├── HomeView.vue          # 首页（Feed流）
│   │   ├── UsersView.vue         # 用户列表页
│   │   ├── UserProfileView.vue   # 用户主页
│   │   └── ProfileView.vue       # 个人设置页
│   ├── stores/           # Pinia stores
│   │   └── user.ts       # 用户状态管理
│   ├── router/           # 路由配置
│   │   └── index.ts
│   ├── App.vue           # 根组件
│   └── main.ts           # 入口文件
├── .env                  # 环境变量
├── package.json
└── vite.config.ts
```

## 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

修改 `.env` 文件：

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3. 启动开发服务器

```bash
npm run dev
```

项目将运行在 `http://localhost:5173`

### 4. 构建生产版本

```bash
npm run build
```

## 主要功能说明

### 1. 用户认证

- **注册**: 用户名、邮箱、密码
- **登录**: 使用邮箱/用户名和密码登录
- **JWT 认证**: 登录后获取 token，存储在 localStorage
- **路由守卫**: 未登录用户无法访问需要认证的页面

### 2. 帖子系统

- **发布帖子**: 支持文字和图片（最多9张）
- **查看帖子流**: 只显示互相关注用户的帖子
- **转发帖子**: 可以添加评论转发
- **删除帖子**: 只能删除自己的帖子
- **图片预览**: 点击图片可以查看大图

### 3. 关注系统

- **双向关注机制**: 必须互相关注才能看到对方的帖子
- **关注状态**:
  - 未关注 (none)
  - 已关注 (following)
  - 被关注 (followed_by)
  - 互相关注 (mutual)
- **关注/取消关注**: 实时更新关注状态

### 4. 用户功能

- **用户列表**: 浏览所有用户，支持搜索
- **用户主页**: 查看用户信息和帖子列表
- **个人设置**: 修改头像、用户名、个人简介

## 核心组件

### PostCard (帖子卡片)

显示帖子内容，包括：
- 用户头像和用户名
- 帖子文字和图片
- 转发的原帖内容
- 操作按钮（转发、删除）
- 发布时间

### PostCreate (发帖组件)

发布新帖子，支持：
- 文字输入（最多500字）
- 图片上传（最多9张，每张不超过5MB）
- 图片预览和删除

### UserCard (用户卡片)

显示用户信息，包括：
- 用户头像
- 用户名和个人简介
- 关注按钮

### FollowButton (关注按钮)

智能关注按钮，根据关注状态显示不同文字：
- "关注" - 未关注
- "已关注" - 单向关注
- "回关" - 对方关注了你
- "互相关注" - 双向关注

## 路由说明

| 路径 | 组件 | 说明 | 需要认证 |
|------|------|------|---------|
| `/login` | LoginView | 登录页 | 否 |
| `/register` | RegisterView | 注册页 | 否 |
| `/` | HomeView | 首页（Feed流） | 是 |
| `/users` | UsersView | 用户列表 | 是 |
| `/users/:id` | UserProfileView | 用户主页 | 是 |
| `/profile` | ProfileView | 个人设置 | 是 |

## 状态管理

使用 Pinia 管理全局状态，主要包括：

### User Store

- **state**:
  - `token`: JWT token
  - `user`: 当前用户信息
  - `isAuthenticated`: 是否已登录

- **actions**:
  - `login(credentials)`: 用户登录
  - `register(userData)`: 用户注册
  - `logout()`: 退出登录
  - `fetchCurrentUser()`: 获取当前用户信息

## API 接口

所有接口都通过 axios 统一管理，配置了：
- 请求拦截器：自动添加 Authorization header
- 响应拦截器：统一错误处理
- 基础URL：从环境变量读取

## 样式说明

- 使用 Element Plus 提供的组件样式
- 自定义样式使用 scoped 避免污染
- 响应式设计，适配不同屏幕尺寸
- 最大内容宽度：800px（内容页）/ 1200px（列表页）

## 注意事项

1. 确保后端服务已启动并运行在 `http://localhost:3000`
2. 需要先在后端创建数据库并初始化表结构
3. 图片上传依赖后端接口，确保上传目录有写权限
4. 开发环境下建议禁用浏览器缓存
5. 生产环境需要配置正确的 API 地址

## License

MIT
