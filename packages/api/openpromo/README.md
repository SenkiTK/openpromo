# OpenPromo API

基于 Hono 框架的 OpenPromo API，支持 RPC 和中间件。

## 功能特性

- **RPC 支持**: 使用 Hono RPC 实现类型安全的客户端调用
- **中间件系统**: 支持 CORS、认证、日志、错误处理等中间件
- **认证系统**: 支持多种认证提供商（local、Google、GitHub）
- **类型安全**: 完整的 TypeScript 类型定义
- **SST 兼容**: 与 SST 框架无缝集成

## 项目结构

```
src/
├── app.ts              # 主应用入口
├── routes.ts           # 路由整理
├── index.ts            # Lambda 处理器导出
├── middleware/         # 中间件目录
│   ├── index.ts        # 中间件导出
│   ├── auth.ts         # 认证中间件
│   ├── cors.ts         # CORS 中间件
│   ├── logger.ts       # 日志中间件
│   └── error.ts        # 错误处理中间件
├── handlers/           # 路由处理器
│   └── auth.ts         # 认证处理器
├── types/              # 类型定义
│   └── index.ts        # API 类型
└── rpc/                # RPC 客户端
    └── client.ts       # RPC 客户端示例
```

## API 端点

### 基础端点
- `GET /` - API 信息
- `GET /health` - 健康检查

### 认证端点
- `POST /auth/:provider` - 用户登录（支持 local、google、github）
- `GET /auth/me` - 获取当前用户信息（需要认证）
- `POST /auth/logout` - 用户登出（需要认证）

## 使用示例

### 1. 用户登录

```typescript
// 本地认证
POST /auth/local
{
  "email": "user@example.com",
  "password": "password123"
}

// Google 认证
POST /auth/google
{
  "token": "google_oauth_token"
}
```

## 开发

### 安装依赖
```bash
npm install
```

### 构建
```bash
npm run build
```

### 部署
```bash
npm run deploy
```

## 环境变量

- `JWT_SECRET`: JWT 签名密钥
- `NODE_ENV`: 运行环境（development/production）

## 中间件说明

- **CORS**: 处理跨域请求
- **认证**: JWT token 验证
- **日志**: 请求/响应日志记录
- **错误处理**: 统一错误处理和响应格式
