// API 类型定义

// 用户类型
export interface User {
  id: string
  email: string
  name: string
  provider?: string
}

// 认证请求类型
export interface AuthRequest {
  email?: string
  password?: string
  token?: string
}

// 认证响应类型
export interface AuthResponse {
  success: boolean
  user: User
  token: string
  provider: string
}

// API 错误响应类型
export interface ErrorResponse {
  error: string
  message?: string
  timestamp?: string
}

// RPC 路由类型定义
export type ApiRoutes = {
  '/auth/:provider': {
    $post: {
      json: AuthRequest
      response: AuthResponse | ErrorResponse
    }
  }
  '/auth/me': {
    $get: {
      response: { user: User } | ErrorResponse
    }
  }
  '/auth/logout': {
    $post: {
      response: { success: boolean; message: string }
    }
  }
}
