import { Hono } from 'hono'
import { authMiddleware, optionalAuthMiddleware } from './middleware'

// 创建路由实例
export const routes = new Hono()

// 健康检查路由
routes.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'openpromo-api'
  })
})

// 测试端点
routes.get('/test', (c) => {
  return c.json({
    message: 'hello',
    timestamp: new Date().toISOString()
  })
})

// 根路径
routes.get('/', (c) => {
  return c.json({
    message: 'OpenPromo API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      test: '/test',
      auth: {
        login: 'POST /auth/:provider',
        me: 'GET /auth/me',
        logout: 'POST /auth/logout'
      }
    }
  })
})
