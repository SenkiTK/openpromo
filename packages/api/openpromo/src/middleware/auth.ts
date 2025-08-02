import { createMiddleware } from 'hono/factory'
import jwt from 'jsonwebtoken'

// JWT 密钥 - 在生产环境中应该从环境变量获取
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// 认证中间件
export const authMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: Missing or invalid token' }, 401)
  }

  const token = authHeader.substring(7) // 移除 "Bearer " 前缀

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    c.set('user', decoded) // 将用户信息存储在上下文中
    await next()
  } catch (error) {
    return c.json({ error: 'Unauthorized: Invalid token' }, 401)
  }
})

// 可选的认证中间件 - 不强制要求认证
export const optionalAuthMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      c.set('user', decoded)
    } catch (error) {
      // 忽略错误，继续处理请求
    }
  }
  
  await next()
})
