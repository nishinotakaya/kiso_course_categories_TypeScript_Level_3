// アプリケーション全体で使用する型定義

export interface User {
  id: string
  username: string
  email: string
  password: string
}

export interface Post {
  id: string
  content: string
  userId: string
  username: string
  createdAt: Date
  updatedAt: Date
}

export interface AuthContextType {
  user: User | null
  users: User[]
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (username: string, email: string, password: string) => Promise<boolean>
} 