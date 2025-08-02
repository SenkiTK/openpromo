import { createMiddleware } from 'hono/factory'
import type { MiddlewareHandler } from 'hono'

// 错误处理中间件
export const errorHandler: MiddlewareHandler = createMiddleware(async (c, next) => {
  try {
    await next()
  } catch (error) {
    console.error('API Error:', error)
    
    // 根据错误类型返回不同的状态码和消息
    if (error instanceof Error) {
      return c.json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
        timestamp: new Date().toISOString()
      }, 500)
    }
    
    return c.json({
      error: 'Unknown Error',
      timestamp: new Date().toISOString()
    }, 500)
  }
})
