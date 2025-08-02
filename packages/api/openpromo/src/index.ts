import { handle } from 'hono/aws-lambda'
import { app } from './app'

// 导出 Lambda 处理器，保持与 SST 的兼容性
export const handler = handle(app)

// 导出应用实例，用于 RPC 类型推断
export { app }
export type { AppType } from './app'
