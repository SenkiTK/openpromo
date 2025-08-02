import { createMiddleware } from 'hono/factory'

// CORS 中间件配置 - 最宽松设置
export const corsMiddleware = createMiddleware(async (c, next) => {
  // 设置最宽松的CORS头
  c.header('Access-Control-Allow-Origin', '*')
  c.header('Access-Control-Allow-Methods', '*')
  c.header('Access-Control-Allow-Headers', '*')
  c.header('Access-Control-Max-Age', '86400')
  
  // 处理预检请求
  if (c.req.method === 'OPTIONS') {
    return c.text('OK', 200)
  }
  
  await next()
})
