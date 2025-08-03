import React, { createContext, useContext, useState, ReactNode } from 'react'

interface User {
  id: string
  username: string
  email: string
  password: string
}

interface AuthContextType {
  user: User | null
  users: User[]
  login: (email: string, password: string) => boolean
  logout: () => void
  register: (username: string, email: string, password: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])

  // 次のIDを計算する関数(ユーザーidが被らないようにする)
  const getNextId = (): number => {
    if (users.length === 0) return 1
    // 最後のユーザーのIDを取得（配列はID順に並んでいるため）
    const lastUser = users[users.length - 1]
    return parseInt(lastUser.id) + 1
  }

  // childrenの中身を確認（開発時のみ）
  console.log('AuthProvider children:', children)

  const login = (email: string, password: string): boolean => {
    const foundUser = users.find(u => u.email === email && u.password === password)
    if (foundUser) {
      setUser(foundUser)
      console.log('ログイン成功:', foundUser)
      return true
    } else {
      console.log('ログイン失敗: ユーザーが見つからないか、パスワードが間違っています')
      return false
    }
  }

  const logout = () => {
    setUser(null)
  }

  const register = (username: string, email: string, password: string): boolean => {
    // メールアドレスの形式チェック
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      console.log('登録失敗: 正しいメールアドレスの形式で入力してください')
      return false
    }

    // パスワードの長さチェック
    if (password.length < 5) {
      console.log('登録失敗: パスワードは5文字以上で入力してください')
      return false
    }

    // メールアドレスの重複チェック
    const existingUser = users.find(u => u.email === email)
    if (existingUser) {
      console.log('登録失敗: このメールアドレスは既に登録されています')
      return false
    }

    const newUser: User = {
      id: getNextId().toString(),
      username: username,
      email: email,
      password: password
    }

    setUsers(prevUsers => [...prevUsers, newUser])
    setUser(newUser)
    console.log('ユーザー登録成功:', newUser)
    return true
  }

  return (
    <AuthContext.Provider value={{ user, users, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
} 