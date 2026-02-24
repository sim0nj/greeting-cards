---
name: "greeting-cards-sop"
description: "贺卡生成项目标准操作流程。涵盖项目部署、功能开发、API集成切换、故障排查和迭代规划。Invoke when user asks about project deployment, development guide, API integration, troubleshooting, or next iteration planning."
---

# 贺卡生成项目标准操作流程 (SOP)

## 项目概述

这是一个基于 React + TypeScript + Vite 的 AI 贺卡生成项目，使用 AI 服务生成个性化贺卡图片和文字。

**技术栈：**
- 前端框架：React 19.2.0
- 构建工具：Vite 6.2.0
- 语言：TypeScript 5.8.2
- UI 组件：Lucide React
- AI 服务：豆包 Seed 2.0（支持切换）

---

## 1. 项目部署和配置流程

### 1.1 环境准备

**前置要求：**
- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

**安装步骤：**
```bash
# 1. 克隆项目
git clone <repository-url>
cd gemini-greeting-cards

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 文件，设置 API 密钥
```

### 1.2 环境变量配置

**必需的环境变量：**
```env
# 豆包 API 密钥（主要）
VITE_DOUBAO_API_KEY=your_doubao_api_key

# 备用 API 密钥（可选）
VITE_GEMINI_API_KEY=your_gemini_api_key
```

**重要说明：**
- Vite 项目中，客户端环境变量必须以 `VITE_` 前缀开头
- 使用 `import.meta.env.VITE_*` 访问环境变量
- 不要在代码中硬编码 API 密钥
- `.env.local` 文件应添加到 `.gitignore`

### 1.3 开发环境启动

```bash
# 启动开发服务器
npm run dev

# 访问应用
# http://localhost:3000/
```

### 1.4 生产环境部署

```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 部署到静态服务器
# 将 dist/ 目录部署到任何静态文件服务器
```

**部署检查清单：**
- [ ] 环境变量已正确配置
- [ ] API 密钥已设置
- [ ] 构建成功无错误
- [ ] 静态资源路径正确
- [ ] HTTPS 配置（推荐）

---

## 2. 功能开发和扩展指南

### 2.1 项目结构

```
gemini-greeting-cards/
├── components/          # React 组件
│   ├── Button.tsx      # 按钮组件
│   └── CardPreview.tsx # 贺卡预览组件
├── services/           # 服务层
│   └── aiService.ts    # AI 服务集成
├── App.tsx             # 主应用组件
├── index.tsx           # 应用入口
├── types.ts            # TypeScript 类型定义
├── .env.local          # 环境变量配置
├── vite.config.ts      # Vite 配置
└── package.json        # 项目依赖
```

### 2.2 添加新的贺卡类型

**步骤：**

1. **更新类型定义** (`types.ts`)
```typescript
export enum Occasion {
  BIRTHDAY = 'Birthday',
  WEDDING = 'Wedding',
  NEW_YEAR = 'New Year',
  THANK_YOU = 'Thank You',
  CUSTOM = 'Custom',
  // 添加新类型
  GRADUATION = 'Graduation',
  CHRISTMAS = 'Christmas'
}
```

2. **更新 UI 表单** (`App.tsx`)
- 在表单中添加新的选项
- 确保表单验证逻辑正确

3. **测试新功能**
- 测试新类型的贺卡生成
- 验证提示词生成逻辑
- 检查 UI 显示

### 2.3 添加新的艺术风格

**步骤：**

1. **更新类型定义** (`types.ts`)
```typescript
export enum ArtStyle {
  WATERCOLOR = 'Watercolor',
  MINIMALIST = 'Minimalist',
  // 添加新风格
  ANIME = 'Anime',
  REALISTIC = 'Realistic'
}
```

2. **优化提示词**
- 在 `aiService.ts` 中调整提示词模板
- 确保风格描述准确

### 2.4 添加新组件

**最佳实践：**

1. **组件文件结构**
```typescript
// components/NewComponent.tsx
import React from 'react';

interface NewComponentProps {
  // 定义 props 类型
}

export const NewComponent: React.FC<NewComponentProps> = (props) => {
  // 组件实现
  return (
    // JSX
  );
};
```

2. **组件命名规范**
- 使用 PascalCase 命名
- 文件名与组件名一致
- 使用语义化命名

3. **样式管理**
- 使用 CSS Modules 或内联样式
- 保持样式一致性
- 响应式设计

---

## 3. API 集成和切换指南

### 3.1 当前 API 配置

**豆包 Seed 2.0 API**
- 端点：`https://api.doubao.com/v1`
- 支持功能：
  - 图片生成：`/images/generations`
  - 文本生成：`/chat/completions`

### 3.2 切换到其他 AI 服务

**切换步骤：**

1. **更新环境变量**
```env
# 添加新的 API 密钥
VITE_NEW_AI_API_KEY=your_new_api_key
```

2. **修改 aiService.ts**
```typescript
// 更新 API 配置
const apiKey = import.meta.env.VITE_NEW_AI_API_KEY;
const BASE_URL = "https://new-api-endpoint.com/v1";

// 调整请求格式
const response = await fetch(`${BASE_URL}/your-endpoint`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    // 根据新 API 调整请求体
  })
});
```

3. **处理响应格式差异**
```typescript
// 根据新 API 的响应格式调整
const data = await response.json();
// 提取图片 URL 或文本内容
```

### 3.3 使用模拟数据

**开发模式配置：**
```typescript
// aiService.ts
const USE_MOCK_DATA = true; // 设置为 true 使用模拟数据

// 模拟数据定义
const mockImages = [
  "https://example.com/image1.jpg",
  "https://example.com/image2.jpg"
];

const mockMessages = [
  "祝福语 1",
  "祝福语 2"
];
```

**何时使用模拟数据：**
- 开发和测试阶段
- API 调用失败时的降级方案
- 演示和展示场景

### 3.4 API 密钥管理最佳实践

**安全建议：**
1. 不要将 API 密钥提交到版本控制
2. 使用环境变量管理密钥
3. 定期轮换 API 密钥
4. 为不同环境使用不同的密钥
5. 监控 API 使用量和成本

---

## 4. 故障排查和维护流程

### 4.1 常见问题及解决方案

#### 问题 1：API 调用失败（CORS 错误）

**症状：**
```
net::ERR_FAILED
TypeError: Failed to fetch
```

**解决方案：**
1. 检查 API 端点是否正确
2. 确认 API 服务是否支持 CORS
3. 使用模拟数据进行开发
4. 考虑添加后端代理服务

#### 问题 2：环境变量未生效

**症状：**
- `import.meta.env.VITE_*` 返回 undefined
- API 密钥无法读取

**解决方案：**
1. 确认环境变量以 `VITE_` 前缀开头
2. 重启开发服务器
3. 检查 `.env.local` 文件位置
4. 验证文件格式（无空格、正确引号）

#### 问题 3：图片生成失败

**症状：**
- 图片无法加载
- 生成超时

**解决方案：**
1. 检查网络连接
2. 验证 API 密钥有效性
3. 检查 API 配额和限制
4. 查看浏览器控制台错误信息
5. 使用模拟数据作为降级方案

#### 问题 4：构建失败

**症状：**
- TypeScript 类型错误
- 模块导入错误

**解决方案：**
```bash
# 清理依赖
rm -rf node_modules package-lock.json
npm install

# 类型检查
npm run typecheck

# 查看详细错误
npm run build -- --debug
```

### 4.2 日志和监控

**开发环境日志：**
```typescript
// 在关键位置添加日志
console.log("API Key configured:", !!apiKey);
console.log("Using mock data:", USE_MOCK_DATA);
console.error("API error:", error);
```

**生产环境建议：**
- 集成错误追踪服务（如 Sentry）
- 添加用户行为分析
- 监控 API 调用成功率
- 设置性能监控

### 4.3 性能优化

**优化建议：**

1. **图片优化**
   - 使用懒加载
   - 添加加载占位符
   - 压缩生成图片

2. **代码优化**
   - 代码分割
   - 组件懒加载
   - 缓存策略

3. **API 优化**
   - 实现请求缓存
   - 添加请求取消
   - 优化重试逻辑

### 4.4 定期维护任务

**每周：**
- [ ] 检查依赖更新
- [ ] 审查错误日志
- [ ] 监控 API 使用情况

**每月：**
- [ ] 更新安全补丁
- [ ] 审查性能指标
- [ ] 清理无用代码

**每季度：**
- [ ] 全面安全审计
- [ ] 技术债务清理
- [ ] 架构评估

---

## 5. 下一个迭代规划

### 5.1 短期目标（1-2 周）

**功能优化：**
- [ ] 添加更多贺卡模板
- [ ] 优化图片生成质量
- [ ] 改进错误提示信息
- [ ] 添加加载动画

**用户体验：**
- [ ] 移动端适配优化
- [ ] 添加使用教程
- [ ] 实现历史记录功能
- [ ] 添加收藏功能

### 5.2 中期目标（1-2 个月）

**核心功能：**
- [ ] 用户账户系统
- [ ] 保存和分享功能
- [ ] 多语言支持
- [ ] 社交媒体集成

**商业化准备：**
- [ ] 订阅系统设计
- [ ] 支付集成
- [ ] 高级模板库
- [ ] API 服务开发

### 5.3 长期目标（3-6 个月）

**平台扩展：**
- [ ] 移动应用开发
- [ ] 企业版功能
- [ ] API 开放平台
- [ ] 合作伙伴集成

**商业化：**
- [ ] 完整订阅系统
- [ ] 企业定制服务
- [ ] 广告系统
- [ ] 数据分析平台

### 5.4 技术债务管理

**当前技术债务：**
1. 缺少后端服务
2. API 密钥暴露风险
3. 缺少测试覆盖
4. 缺少 CI/CD 流程

**解决方案：**
1. 开发后端 API 代理
2. 实现密钥管理服务
3. 添加单元测试和集成测试
4. 设置自动化部署流程

### 5.5 迭代流程

**每个迭代周期：**
1. **计划阶段**（2 天）
   - 确定迭代目标
   - 分解任务
   - 估算工作量

2. **开发阶段**（1-2 周）
   - 功能开发
   - 代码审查
   - 测试验证

3. **发布阶段**（1-2 天）
   - 部署到生产环境
   - 监控和验证
   - 收集反馈

4. **回顾阶段**（1 天）
   - 总结经验
   - 调整计划
   - 改进流程

---

## 6. 开发规范

### 6.1 代码规范

**TypeScript：**
- 使用严格模式
- 明确定义类型
- 避免使用 `any`
- 使用接口和类型别名

**React：**
- 使用函数组件
- 使用 Hooks
- 组件职责单一
- Props 类型定义

**命名规范：**
- 组件：PascalCase
- 函数：camelCase
- 常量：UPPER_SNAKE_CASE
- 文件：与导出内容一致

### 6.2 Git 工作流

**分支策略：**
```
main (生产分支)
  ├── develop (开发分支)
  │   ├── feature/new-feature (功能分支)
  │   ├── bugfix/bug-fix (修复分支)
  │   └── refactor/code-refactor (重构分支)
```

**提交信息规范：**
```
feat: 添加新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具相关
```

### 6.3 测试规范

**测试类型：**
- 单元测试：测试独立函数和组件
- 集成测试：测试模块间交互
- E2E 测试：测试完整用户流程

**测试覆盖率目标：**
- 核心功能：80%+
- 工具函数：90%+
- UI 组件：70%+

---

## 7. 文档和知识管理

### 7.1 必需文档

**项目文档：**
- [x] README.md - 项目介绍
- [x] API 文档 - API 使用说明
- [ ] 架构文档 - 系统设计
- [ ] 部署文档 - 部署指南

**开发文档：**
- [ ] 贡献指南
- [ ] 开发环境设置
- [ ] 测试指南
- [ ] 发布流程

### 7.2 知识库维护

**定期更新：**
- 技术选型决策记录
- 问题解决方案库
- 最佳实践总结
- 团队经验分享

---

## 8. 应急响应

### 8.1 服务中断

**响应流程：**
1. 确认问题范围
2. 启动降级方案（模拟数据）
3. 通知相关方
4. 排查根本原因
5. 修复并验证
6. 事后总结

### 8.2 安全事件

**响应流程：**
1. 立即隔离受影响系统
2. 评估影响范围
3. 通知安全团队
4. 收集证据
5. 修复漏洞
6. 加强防护措施

---

## 联系和支持

**项目维护者：** [维护者信息]
**技术支持：** [支持渠道]
**文档更新：** [最后更新日期]

---

**版本历史：**
- v1.0 - 初始版本
- v1.1 - 添加迭代规划
- v1.2 - 完善故障排查指南
