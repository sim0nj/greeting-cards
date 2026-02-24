# 后端 API 服务设计文档

## 概述

本文档描述了贺卡生成项目的后端 API 服务架构设计，用于支持生产环境的部署和商业化运营。

---

## 1. 技术栈选择

### 推荐技术栈
- **运行时**: Node.js 18+ 或 Python 3.11+
- **框架**: Express.js (Node.js) 或 FastAPI (Python)
- **数据库**: PostgreSQL (主数据库) + Redis (缓存)
- **文件存储**: AWS S3 或阿里云 OSS
- **认证**: JWT (JSON Web Tokens)
- **API 文档**: OpenAPI/Swagger

### 替代方案
- **Serverless**: AWS Lambda + API Gateway
- **容器化**: Docker + Kubernetes
- **BaaS**: Supabase 或 Firebase

---

## 2. API 端点设计

### 2.1 认证端点

```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh-token
POST /api/auth/forgot-password
POST /api/auth/reset-password
GET  /api/auth/me
```

### 2.2 用户端点

```
GET    /api/users/profile
PUT    /api/users/profile
DELETE /api/users/account
GET    /api/users/usage
PUT    /api/users/preferences
```

### 2.3 贺卡端点

```
POST   /api/cards/generate
GET    /api/cards/history
GET    /api/cards/favorites
POST   /api/cards/:id/favorite
DELETE /api/cards/:id/favorite
DELETE /api/cards/:id
GET    /api/cards/:id
```

### 2.4 订阅端点

```
GET  /api/subscriptions/plans
POST /api/subscriptions/subscribe
PUT  /api/subscriptions/cancel
GET  /api/subscriptions/current
```

### 2.5 支付端点

```
POST /api/payments/create-session
POST /api/payments/webhook
GET  /api/payments/history
```

---

## 3. 数据库设计

### 3.1 用户表 (users)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  subscription_tier VARCHAR(20) DEFAULT 'free',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false
);
```

### 3.2 贺卡表 (cards)

```sql
CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  message TEXT NOT NULL,
  card_size VARCHAR(50),
  occasion VARCHAR(50),
  style VARCHAR(50),
  tone VARCHAR(50),
  language VARCHAR(10),
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB
);
```

### 3.3 订阅表 (subscriptions)

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan_id VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL,
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancel_at_period_end BOOLEAN DEFAULT false,
  stripe_subscription_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3.4 使用统计表 (usage_stats)

```sql
CREATE TABLE usage_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  cards_generated INT DEFAULT 0,
  period_start TIMESTAMP NOT NULL,
  period_end TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. 认证和授权

### 4.1 JWT Token 结构

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "subscriptionTier": "premium",
  "iat": 1234567890,
  "exp": 1234571490
}
```

### 4.2 认证中间件

```typescript
// Node.js 示例
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

---

## 5. API 速率限制

### 5.1 限制策略

```typescript
const rateLimits = {
  free: {
    cardsPerMonth: 5,
    requestsPerHour: 100
  },
  basic: {
    cardsPerMonth: 50,
    requestsPerHour: 500
  },
  premium: {
    cardsPerMonth: -1, // 无限制
    requestsPerHour: 2000
  },
  enterprise: {
    cardsPerMonth: -1,
    requestsPerHour: 10000
  }
};
```

### 5.2 Redis 缓存策略

```typescript
// 缓存用户使用情况
const cacheKey = `usage:${userId}`;
const ttl = 3600; // 1 小时

await redis.setex(cacheKey, ttl, JSON.stringify(usageData));
```

---

## 6. 文件存储

### 6.1 S3 存储结构

```
bucket-name/
├── cards/
│   ├── {year}/
│   │   ├── {month}/
│   │   │   ├── {day}/
│   │   │   │   ├── {cardId}.png
│   │   │   │   └── {cardId}_thumbnail.png
├── avatars/
│   └── {userId}.jpg
└── templates/
    └── {templateId}.png
```

### 6.2 上传流程

1. 前端生成图片
2. 前端请求预签名 URL
3. 前端直接上传到 S3
4. 后端验证并更新数据库

---

## 7. AI 服务集成

### 7.1 API 密钥管理

```typescript
// 使用环境变量和密钥管理服务
const getApiKey = async (provider: string) => {
  // 从 AWS Secrets Manager 或 Azure Key Vault 获取
  const secret = await secretsManager.getSecretValue({
    SecretId: `ai/${provider}-api-key`
  });
  
  return secret.SecretString;
};
```

### 7.2 请求代理

```typescript
// 后端代理 AI API 请求
app.post('/api/ai/generate-image', authMiddleware, async (req, res) => {
  // 1. 检查用户配额
  // 2. 调用 AI API
  // 3. 存储结果
  // 4. 更新使用统计
  // 5. 返回结果
});
```

---

## 8. 安全措施

### 8.1 输入验证

```typescript
import { body, validationResult } from 'express-validator';

app.post('/api/cards/generate', [
  body('recipient').trim().escape().notEmpty(),
  body('occasion').isIn(Object.values(Occasion)),
  body('style').isIn(Object.values(ArtStyle)),
  body('tone').trim().escape(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // 处理请求
});
```

### 8.2 CORS 配置

```typescript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 8.3 安全头

```typescript
app.use(helmet());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
```

---

## 9. 监控和日志

### 9.1 应用监控

- **性能监控**: New Relic 或 DataDog
- **错误追踪**: Sentry
- **日志管理**: ELK Stack 或 CloudWatch Logs

### 9.2 关键指标

- API 响应时间
- 错误率
- 用户活跃度
- 卡片生成成功率
- AI API 调用次数和成本

---

## 10. 部署架构

### 10.1 生产环境架构

```
┌─────────────┐
│   CDN       │ (CloudFront/CloudFlare)
└──────┬──────┘
       │
┌──────▼──────┐
│ Load Balancer│
└──────┬──────┘
       │
┌──────▼──────┐
│  API Server │ (Multiple instances)
└──────┬──────┘
       │
┌──────▼──────┐
│  Database   │ (PostgreSQL + Redis)
└─────────────┘
```

### 10.2 CI/CD 流程

1. 代码推送到 GitHub
2. 自动运行测试
3. 构建Docker镜像
4. 部署到生产环境
5. 健康检查

---

## 11. 成本估算

### 11.1 基础设施成本（月度）

- **云服务器**: $50-200
- **数据库**: $20-100
- **存储**: $10-50
- **CDN**: $10-50
- **监控**: $10-30
- **总计**: $100-430/月

### 11.2 AI API 成本

- **图片生成**: $0.02-0.10/张
- **文本生成**: $0.001-0.01/次

---

## 12. 下一步行动

1. **选择技术栈**并搭建开发环境
2. **实现核心 API**端点
3. **设置数据库**和缓存
4. **集成支付系统**
5. **配置监控和日志**
6. **编写测试**
7. **部署到生产环境**

---

**文档版本**: 1.0
**最后更新**: 2026-02-15
