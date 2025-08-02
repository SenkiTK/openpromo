import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { loggerMiddleware, errorHandler } from './middleware'
import { auth } from './auth'
import { routes as apiRoutes } from './routes'
import { testDbRouter } from './routes/test-db'

// 创建主应用实例
export const app = new Hono()

// 全局中间件
app.use('*', errorHandler)
app.use('*', loggerMiddleware)
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowHeaders: ['*'],
  credentials: false
}))

// 测试端点 - 验证CORS和连接性
app.get('/api/test-cors', (c) => {
  return c.json({
    message: 'CORS test successful',
    timestamp: new Date().toISOString(),
    origin: c.req.header('Origin') || 'no-origin',
    method: c.req.method
  })
})

// better-auth 路由 - 现在CORS在基础设施级别处理
app.on(['POST', 'GET'], '/api/auth/**', (c) => {
  return auth.handler(c.req.raw)
})

// 注册其他路由
app.route('/api', apiRoutes)

// Register test database routes
app.route('/api/test-db', testDbRouter)

// 404 处理
app.notFound((c) => {
  return c.json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    timestamp: new Date().toISOString()
  }, 404)
})

// 导出应用类型，用于 RPC 类型推断
export type AppType = typeof app
