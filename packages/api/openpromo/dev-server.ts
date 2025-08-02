import { serve } from '@hono/node-server'
import { app } from './src/app'

const port = 3001

console.log(`🚀 Starting Hono dev server on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})

console.log(`✅ Hono API server is running on http://localhost:${port}`)
