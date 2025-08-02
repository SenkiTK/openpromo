import { createMiddleware } from 'hono/factory'

// 日志中间件配置
export const loggerMiddleware = createMiddleware(async (c, next) => {
  const start = Date.now()
  const method = c.req.method
  const url = c.req.url
  
  console.log(`[${new Date().toISOString()}] --> ${method} ${url}`)
  
  await next()
  
  const end = Date.now()
  const status = c.res.status
  const duration = end - start
  
  console.log(`[${new Date().toISOString()}] <-- ${method} ${url} ${status} ${duration}ms`)
})
