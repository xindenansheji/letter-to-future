# 给未来的一封信

**写下此刻，寄往未来** —— 一个允许用户写信并定时发送到指定邮箱的暖心 Web 应用。

用户可以在主页写下信件内容，指定未来的某个时间点，系统将在约定时间自动将信件发送到收件人邮箱。管理员可通过后台管理系统查看、搜索和删除所有信件。

---

## 目录

- [项目架构](#项目架构)
- [技术栈](#技术栈)
- [数据库设计](#数据库设计)
- [后端结构](#后端结构)
- [前端结构](#前端结构)
- [API 接口文档](#api-接口文档)
- [快速开始](#快速开始)
- [部署指南](#部署指南)
- [常见问题](#常见问题)

---

## 项目架构

```
demo/
├── backend/                      # 后端服务（Node.js + Express）
│   ├── config/
│   │   └── db.js                 # MySQL 数据库连接池配置
│   ├── middleware/
│   │   └── auth.js               # JWT 身份验证中间件
│   ├── routes/
│   │   ├── admin.js              # 管理后台路由（登录、信件 CRUD）
│   │   └── letters.js            # 公开信件提交路由
│   ├── services/
│   │   ├── mailer.js             # Nodemailer 邮件发送服务
│   │   └── scheduler.js          # node-cron 定时任务调度器
│   ├── app.js                    # Express 入口文件
│   ├── seed.js                   # 数据库初始化 + 管理员账号写入
│   ├── package.json
│   └── .env                      # 环境变量配置文件
│
├── frontend/                     # 前端应用（Vue 3 + TypeScript + Vite）
│   ├── src/
│   │   ├── api/
│   │   │   └── index.ts          # Axios API 封装层
│   │   ├── components/
│   │   │   ├── LetterForm.vue    # 信件提交表单组件
│   │   │   ├── LetterTable.vue   # 信件列表表格组件
│   │   │   └── LetterDetail.vue  # 信件详情弹窗组件
│   │   ├── pages/
│   │   │   ├── HomePage.vue      # 首页（写信页面）
│   │   │   ├── AdminLogin.vue    # 管理员登录页
│   │   │   └── AdminDashboard.vue # 管理后台首页
│   │   ├── router/
│   │   │   └── index.ts          # Vue Router 路由配置
│   │   ├── App.vue               # 根组件（页面过渡动画）
│   │   ├── main.ts               # 应用入口
│   │   └── style.css             # 全局样式 + 设计系统 + 动画
│   ├── index.html                # HTML 入口（Google Fonts）
│   ├── vite.config.ts            # Vite 配置（代理 /api 到后端）
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── tsconfig.json
│   └── package.json
│
└── README.md                     # 本文档
```

---

## 技术栈

### 后端

| 技术 | 用途 |
|------|------|
| **Node.js** (v18+) | 运行时环境 |
| **Express** (v4) | Web 框架，构建 RESTful API |
| **mysql2** (v3) | MySQL 数据库驱动（连接池） |
| **jsonwebtoken** | JWT 令牌生成与验证 |
| **bcryptjs** | 管理员密码哈希加密 |
| **nodemailer** | SMTP 邮件发送 |
| **node-cron** | 定时任务调度 |
| **dotenv** | 环境变量加载 |

### 前端

| 技术 | 用途 |
|------|------|
| **Vue 3** (Composition API) | 前端框架 |
| **TypeScript** | 类型安全 |
| **Vite** | 构建工具 + 开发服务器 |
| **Vue Router 4** | 前端路由（懒加载） |
| **Axios** | HTTP 客户端 |
| **Tailwind CSS** | 原子化 CSS 框架 |
| **Google Fonts** | 字体加载（Playfair Display / Noto Serif SC / Inter / Noto Sans SC） |

### 数据库

| 技术 | 用途 |
|------|------|
| **MySQL** (8.0+) | 关系型数据库 |
| 数据库名：`deng` | 项目专属数据库 |

---

## 数据库设计

### 数据库 `deng`

包含两张表：`letters`（信件表）和 `admins`（管理员表）。

### 1. 信件表 `letters`

存储所有用户提交的信件数据。

```sql
CREATE TABLE letters (
  id             INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  recipient_email VARCHAR(255) NOT NULL COMMENT '收件人邮箱',
  sender_name    VARCHAR(100) DEFAULT NULL COMMENT '寄信人昵称',
  content        TEXT         NOT NULL COMMENT '信件内容',
  send_at        DATETIME     NOT NULL COMMENT '定时发送时间',
  is_sent        TINYINT(1)   NOT NULL DEFAULT 0  COMMENT '是否已发送: 0=待发送, 1=已发送',
  is_deleted     TINYINT(1)   NOT NULL DEFAULT 0  COMMENT '软删除标记: 0=正常, 1=已删除',
  token          VARCHAR(64)  NOT NULL COMMENT '唯一查询令牌',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**字段说明：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | INT (自增) | 主键，唯一的信件编号 |
| `recipient_email` | VARCHAR(255) | 收件人的邮箱地址 |
| `sender_name` | VARCHAR(100) | 寄信人的昵称（可选） |
| `content` | TEXT | 信件正文内容 |
| `send_at` | DATETIME | 指定发送时间，系统在此时间后自动发信 |
| `is_sent` | TINYINT(1) | 发送状态：0 = 待发送 / 1 = 已发送 |
| `is_deleted` | TINYINT(1) | 软删除：0 = 正常 / 1 = 已删除（管理员删除时仅标记） |
| `token` | VARCHAR(64) | 随机生成的 32 位十六进制令牌，用于唯一标识（投递成功后展示给用户） |
| `created_at` | DATETIME | 信件创建时间（自动填充） |
| `updated_at` | DATETIME | 最后更新时间（自动更新） |

### 2. 管理员表 `admins`

存储管理员的认证信息。

```sql
CREATE TABLE admins (
  id       INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50)  NOT NULL UNIQUE COMMENT '管理员用户名',
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt 加密后的密码哈希'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**字段说明：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | INT (自增) | 主键 |
| `username` | VARCHAR(50) | 用户名（唯一索引，默认值：`admin`） |
| `password` | VARCHAR(255) | 经过 bcryptjs 加密的密码哈希（默认密码：`123456`） |

### 数据库关系图

```
┌──────────────────────────────────────────────────────────────┐
│                     Database: deng                            │
├─────────────────────┬────────────────────────────────────────┤
│     letters         │              admins                    │
├─────────────────────┼────────────────────────────────────────┤
│  id (PK)            │  id (PK)                               │
│  recipient_email    │  username (UNIQUE)                     │
│  sender_name        │  password (bcrypt hashed)              │
│  content            │                                        │
│  send_at            │                                        │
│  is_sent (0/1)      │                                        │
│  is_deleted (0/1)   │                                        │
│  token (UUID)       │                                        │
│  created_at         │                                        │
│  updated_at         │                                        │
└─────────────────────┴────────────────────────────────────────┘
```

---

## 后端结构

### 启动流程

```
app.js 启动
  ├── 加载 .env 环境变量
  ├── 连接 MySQL（config/db.js ── mysql2 连接池）
  ├── 注册中间件
  │     ├── cors（跨域）
  │     ├── express.json（JSON 解析）
  │     └── auth（JWT 验证，保护 /api/admin/*）
  ├── 注册路由
  │     ├── GET /api/letters/check/:token  → 通过 token 查询信件
  │     ├── POST /api/letters              → 提交新信件（公开）
  │     ├── POST /api/admin/login          → 管理员登录（公开）
  │     ├── GET /api/admin/letters         → 信件列表（需 JWT）
  │     ├── GET /api/admin/letters/:id     → 信件详情（需 JWT）
  │     └── DELETE /api/admin/letters/:id  → 软删除信件（需 JWT）
  ├── 运行 seed.js
  │     └── 检查并写入默认管理员（admin / 123456）
  ├── 验证 SMTP 连接（mailer.js）
  └── 启动定时任务（scheduler.js）
        └── cron: * * * * *（每分钟）
              └── 查询待发送信件 → 发送邮件 → 标记 is_sent
```

### 各模块职责

| 文件 | 职责 |
|------|------|
| `app.js` | Express 应用入口：中间件、路由注册、SMTP 验证、调度器启动 |
| `config/db.js` | 创建 MySQL 连接池（`mysql2/promise`），导出 `pool.query()` |
| `middleware/auth.js` | JWT 验证中间件：从 `Authorization: Bearer <token>` 提取并验证令牌 |
| `routes/letters.js` | 公开路由：投递信件 + token 查询，含字段验证和 XSS 防护 |
| `routes/admin.js` | 受保护路由：登录（bcrypt 比对 + JWT 签发）、信件分页列表、详情、删除 |
| `services/mailer.js` | Nodemailer SMTP 客户端：QQ 邮箱 (smtp.qq.com:465)，HTML 邮件模板 |
| `services/scheduler.js` | node-cron 调度器：每分钟扫描待发送信件，限 10 封/轮，失败不阻塞 |
| `seed.js` | 自动建表 + 插入管理员账号（幂等，`INSERT IGNORE`） |
| `.env` | 环境变量：DB 配置、JWT_SECRET、SMTP 账号 |

### 关键配置（`.env`）

```env
# 数据库
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=deng

# JWT
JWT_SECRET=your_jwt_secret_here

# SMTP（QQ邮箱）
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USER=your_email@qq.com
SMTP_PASS=your_smtp_authorization_code
```

### 邮件模板

寄件人使用 SMTP 配置的邮箱发送，收件人由信件 `recipient_email` 字段指定。邮件 HTML 模板包含：

- 信封 ✉ 样式的标题装饰
- 收件人问候语
- 信件正文内容（保留换行格式）
- 系统签名落款

---

## 前端结构

### 路由设计

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | HomePage | 首页：写信表单 + 星空背景 + 装饰卡片 |
| `/admin/login` | AdminLogin | 管理员登录：毛玻璃卡片 + 深色渐变背景 |
| `/admin/dashboard` | AdminDashboard | 管理后台：统计面板 + 信件列表 + 分页 |

路由使用 `vue-router` 的懒加载（`defineAsyncComponent`），并配置 `<Transition name="page">` 页面过渡动画。

### 组件树

```
App.vue
  └── <router-view> (页面过渡)
        ├── HomePage.vue
        │     ├── 导航栏 (固定 + 滚动阴影)
        │     ├── 英雄区 (星空粒子 + 浮动信封)
        │     ├── 写信区
        │     │     └── LetterForm.vue
        │     │           ├── 收件邮箱输入 (必填 + 验证)
        │     │           ├── 寄信人输入 (选填)
        │     │           ├── 信件内容文本域 (字数统计 0/2000)
        │     │           ├── 定时发送时间选择 (明天起)
        │     │           └── 提交按钮 (流光 + loading)
        │     ├── 装饰卡片
        │     ├── 成功弹窗 (信封展开动画)
        │     └── 回到顶部按钮
        │
        ├── AdminLogin.vue
        │     ├── 返回首页链接
        │     ├── 登录卡片 (毛玻璃 + 深色背景)
        │     │     ├── 用户名输入 (👤 前缀图标)
        │     │     ├── 密码输入 (🔑 前缀 + 👁 切换可见)
        │     │     └── 登录按钮 (loading + 脉冲)
        │     └── 错误提示 (滑动出现)
        │
        └── AdminDashboard.vue
              ├── 粘性导航栏 (滚动阴影)
              │     ├── 品牌名 + 信件总数
              │     └── 退出登录按钮
              ├── 统计面板 (3 卡片: 全部/待发送/已发送)
              ├── 信件列表区
              │     ├── 搜索框 (🔍 前缀)
              │     └── LetterTable.vue
              │           ├── 骨架屏加载 (5 行脉冲)
              │           ├── 数据表格 (ID/寄信人/邮箱/时间/状态/操作)
              │           │     ├── 待发送徽标 (黄色 + 脉冲圆点)
              │           │     └── 已发送徽标 (绿色 + 脉冲圆点)
              │           ├── 分页器 (数字按钮)
              │           └── 空状态 (📭 图标 + 提示文字)
              ├── LetterDetail.vue (Teleport 弹窗)
              │     ├── scale 缩放进入动画
              │     ├── 信封图标 + 寄信人标题
              │     ├── 元信息 (收件人/发送时间/创建时间/状态)
              │     ├── 信件正文 (衬线字体 + 暖色背景)
              │     └── ✕ 关闭按钮
              └── 回到顶部按钮
```

### 设计系统（CSS 变量）

所有视觉属性均通过 CSS 自定义属性集中管理，实现统一的设计语言。

**配色：**

| 变量 | 值 | 用途 |
|------|-----|------|
| `--color-bg` | `#f8f4ef` | 页面背景（暖白） |
| `--color-primary` | `#2c1810` | 主文字色（深棕） |
| `--color-accent` | `#c8935f` | 强调色（金色） |
| `--color-danger` | `#c0392b` | 危险操作（红） |
| `--color-success` | `#27ae60` | 成功状态（绿） |

**字体：**

| 变量 | 字体 | 用途 |
|------|------|------|
| `--font-body` | Noto Serif SC, serif | 正文/信件内容 |
| `--font-ui` | Inter, Noto Sans SC | 界面元素/按钮/表单 |
| `--font-display` | Playfair Display, serif | 标题/装饰文字 |

**动画：**

| 动画名 | 说明 |
|--------|------|
| `star-twinkle` | 星空粒子闪烁 |
| `float` | 元素上下浮动（信封/图标） |
| `envelope-open` | 成功弹窗信封打开 |
| `scroll-indicator` | 滚动指示器箭头跳动 |
| `skeleton-pulse` | 骨架屏脉冲 |
| `header-slide-down` | 导航栏滑入 |
| `content-fade-in` | 内容渐入 + 上移 |
| `badge-pulse` | 状态徽标呼吸光晕 |
| `shimmer` | 按钮流光效果 |
| `spin` | 加载旋转 |

**过渡：**

| 名称 | 时机 |
|------|------|
| `page` | 路由切换（页面进出） |
| `fade` | 弹窗遮罩显示/隐藏 |
| `scale` | 弹窗内容缩放 |
| `slide-up` | 错误/提示信息滑动 |

### 交互反馈

- **导航栏**：滚动超过 60px 出现毛玻璃背景 + 阴影，滚动超过 400px 显示回到顶部按钮
- **表单输入**：空值/格式错误时红色边框 + 错误消息，输入即清除错误
- **提交按钮**：点击后显示 spinner + "投递中..."，防止重复提交
- **成功弹窗**：信封缩放旋转入场动画
- **管理员后台**：删除需 `confirm()` 确认
- **表格行**：hover 高亮 + pointer 光标，点击行打开详情
- **分页**：当前页高亮，首尾页按钮禁用状态
- **空状态**：`v-if` 判断，显示 📭 图标 + 提示文字
- **骨架屏**：加载中显示 5 行脉冲占位，加载完成后替换为实际数据

---

## API 接口文档

所有 API 返回统一格式：

```json
{
  "code": 200,
  "message": "操作成功",
  "data": { ... }
}
```

### 1. 提交信件（公开）

```
POST /api/letters
Content-Type: application/json

{
  "recipient_email": "friend@example.com",
  "sender_name": "小明",
  "content": "未来的你还好吗？",
  "send_at": "2026-12-25 10:00:00"
}
```

**请求参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `recipient_email` | string | 是 | 收件人邮箱，需合法邮箱格式 |
| `sender_name` | string | 否 | 寄信人昵称，最长 100 字符 |
| `content` | string | 是 | 信件内容，10~2000 字符 |
| `send_at` | string | 是 | 发送时间，格式 `YYYY-MM-DD HH:mm:ss`，需在 1 分钟后 |

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "投递成功，信件将在指定时间送达",
  "data": {
    "id": 1,
    "token": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
    "letter_url": "/letter/a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4"
  }
}
```

**错误响应：**

```json
{
  "code": 400,
  "message": "请提供有效的收件人邮箱",
  "data": null
}
```

---

### 2. 查询信件（公开）

```
GET /api/letters/check/:token
```

**路径参数：**

| 参数 | 说明 |
|------|------|
| `token` | 信件唯一令牌（提交成功后返回的 32 位十六进制字符串） |

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "recipient_email": "friend@example.com",
    "sender_name": "小明",
    "content": "未来的你还好吗？",
    "send_at": "2026-12-25 10:00:00",
    "is_sent": false,
    "created_at": "2026-05-25T12:00:00.000Z"
  }
}
```

---

### 3. 管理员登录

```
POST /api/admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}
```

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJI... (JWT token)",
    "expires_in": "24小时"
  }
}
```

**错误响应（401）：**

```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

**Token 使用：** 后续请求需在 Header 中添加 `Authorization: Bearer <token>`，令牌有效期 24 小时。

---

### 4. 获取信件列表（需认证）

```
GET /api/admin/letters?page=1&pageSize=20
Authorization: Bearer <token>
```

**查询参数：**

| 参数 | 类型 | 必填 | 默认 | 说明 |
|------|------|------|------|------|
| `page` | number | 否 | 1 | 页码，从 1 开始 |
| `pageSize` | number | 否 | 20 | 每页数量，最大 100 |

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "list": [
      {
        "id": 1,
        "recipient_email": "friend@example.com",
        "sender_name": "小明",
        "content": "未来的你还好吗？",
        "send_at": "2026-12-25 10:00:00",
        "is_sent": false,
        "is_deleted": false,
        "created_at": "2026-05-25T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

### 5. 获取信件详情（需认证）

```
GET /api/admin/letters/:id
Authorization: Bearer <token>
```

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "recipient_email": "friend@example.com",
    "sender_name": "小明",
    "content": "未来的你还好吗？",
    "send_at": "2026-12-25 10:00:00",
    "is_sent": false,
    "is_deleted": false,
    "created_at": "2026-05-25T12:00:00.000Z",
    "updated_at": "2026-05-25T12:00:00.000Z"
  }
}
```

**错误响应（404）：**

```json
{
  "code": 404,
  "message": "信件不存在或已被删除",
  "data": null
}
```

---

### 6. 删除信件（需认证）

```
DELETE /api/admin/letters/:id
Authorization: Bearer <token>
```

采用**软删除**策略，仅将 `is_deleted` 标记为 1，不会物理删除数据。

**成功响应（200）：**

```json
{
  "code": 200,
  "message": "已删除",
  "data": null
}
```

---

## 快速开始

### 环境要求

- Node.js >= 18
- MySQL >= 8.0
- npm >= 9

### 1. 克隆项目

```bash
git clone <your-repository-url>
cd demo
```

### 2. 配置环境变量

编辑 `backend/.env` 文件：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=deng

JWT_SECRET=your_jwt_secret_here

SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USER=your_email@qq.com
SMTP_PASS=your_smtp_authorization_code
```

> **获取 QQ 邮箱 SMTP 授权码：**
> 1. 登录 QQ 邮箱 → 设置 → 账户
> 2. 开启 SMTP 服务 → 生成授权码
> 3. 将授权码填入 `SMTP_PASS`，邮箱地址填入 `SMTP_USER`

### 3. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS deng DEFAULT CHARSET utf8mb4;
```

> 表结构会在后端首次启动时自动创建（通过 `seed.js`）。

### 4. 安装并启动后端

```bash
cd backend
npm install
node app.js
```

后端默认运行在 `http://localhost:3000`。

### 5. 安装并启动前端

```bash
cd frontend
npm install
npm run dev
```

前端默认运行在 `http://localhost:5173`（若 5173 被占用则自动切换到 5174）。

### 6. 访问

- 主页：`http://localhost:5173`
- 管理后台：`http://localhost:5173/admin/login`
- 管理员账号：`admin` / `123456`

---

## 部署指南

### 生产环境构建

```bash
cd frontend
npm run build
```

构建产物在 `frontend/dist/` 目录，可部署到 Nginx、Apache 或 CDN。

### Nginx 配置建议

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    root /path/to/frontend/dist;
    index index.html;

    # 前端路由 SPA 支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理到后端
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 后端进程管理（推荐 PM2）

```bash
npm install -g pm2
cd backend
pm2 start app.js --name "letter-app"
pm2 save
pm2 startup
```

### 修改发件人邮箱

部署后如需更换发件人邮箱：

1. 修改 `backend/.env` 中的 `SMTP_USER` 和 `SMTP_PASS`
2. 重启后端服务：`pm2 restart letter-app`

---

## 常见问题

### Q: 为什么我收不到邮件？

可能原因：
1. 收件人邮箱地址填写错误
2. 发送时间未到（信件在指定时间之后才会发送）
3. SMTP 授权码错误（检查 `.env` 配置）
4. 邮件被归入垃圾邮箱
5. QQ 邮箱有每日发送上限

### Q: 定时发送准确吗？

系统使用 `node-cron` 每分钟轮询一次，查询条件为 `send_at <= NOW()`，因此信件会在指定时间后 **1 分钟内** 发送，误差不超过 60 秒。

### Q: 能否修改管理员密码？

可以直接在 MySQL 中更新：

```sql
UPDATE admins SET password = '<bcrypt_hash>' WHERE username = 'admin';
```

也可以修改 `seed.js` 中的默认密码后重启服务（仅首次写入生效）。

### Q: 发件人邮箱会暴露给收件人吗？

是的。根据 SMTP 协议，收件人可以看到邮件的发件人地址（From 字段）。建议使用专用的"小号"邮箱作为发件人。

### Q: 支持哪些邮箱作为收件地址？

任何合法的邮箱地址均可作为收件人。发件人需使用支持 SMTP 的邮箱（本项目默认配置为 QQ 邮箱）。

### Q: 如何查看已删除的信件？

目前管理后台不展示已删除信件（API 查询时过滤 `is_deleted = 0`）。如需恢复，可直接操作数据库：

```sql
UPDATE letters SET is_deleted = 0 WHERE id = <id>;
```

---

## 开发备注

- **端口冲突**：若 `3000` 端口被占用，可通过 `netstat -ano | findstr :3000` 查找 PID 并 `taskkill /PID <PID> /F` 释放。
- **Windows PowerShell**：PowerShell 不支持 `&&` 运算符，请使用 `;` 分隔多条命令。
- **数据库字符集**：使用 `utf8mb4` 以支持 Emoji 和特殊字符。
- **邮件发送上限**：定时任务每次轮询最多处理 10 封信件，防止 SMTP 限流。