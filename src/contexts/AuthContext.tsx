import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { saveUser, getUserByEmail, getAllUsers, createFollow, deleteFollow, getFollowingUserIds, isUserFollowing, createLike, deleteLike, getLikeCountByPostId, isPostLiked } from '../utils/indexedDB'
import { User, AuthContextType } from '../types'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// AuthProviderコンポーネントの子要素を定義
interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])

  // 初期化時にIndexedDBからユーザーを読み込む
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const allUsers = await getAllUsers()
        setUsers(allUsers)
      } catch (error) {
        console.error('ユーザーの読み込みに失敗しました:', error)
      }
    }
    loadUsers()
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const foundUser = await getUserByEmail(email)
      if (foundUser && foundUser.password === password) {
        setUser(foundUser)
        console.log('ログイン成功:', foundUser)
        return true
      } else {
        console.log('ログイン失敗: ユーザーが見つからないか、パスワードが間違っています')
        return false
      }
    } catch (error) {
      console.error('ログインエラー:', error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
  }

  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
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
      const existingUser = await getUserByEmail(email)
      if (existingUser) {
        console.log('登録失敗: このメールアドレスは既に登録されています')
        return false
      }

      // IndexedDBにユーザーを保存
      const userId = await saveUser({
        username,
        email,
        password
      })

      const newUser: User = {
        id: userId,
        username,
        email,
        password
      }

      setUsers(prevUsers => [...prevUsers, newUser])
      setUser(newUser)
      console.log('ユーザー登録成功:', newUser)
      return true
    } catch (error) {
      console.error('ユーザー登録エラー:', error)
      return false
    }
  }

  const followUser = async (userId: string): Promise<boolean> => {
    if (!user) return false
    try {
      await createFollow(user.id, userId)
      return true
    } catch (error) {
      console.error('フォローエラー:', error)
      return false
    }
  }

  const unfollowUser = async (userId: string): Promise<boolean> => {
    if (!user) return false
    try {
      await deleteFollow(user.id, userId)
      return true
    } catch (error) {
      console.error('アンフォローエラー:', error)
      return false
    }
  }

  const getFollowingUsers = async (): Promise<string[]> => {
    if (!user) return []
    try {
      return await getFollowingUserIds(user.id)
    } catch (error) {
      console.error('フォロー中ユーザー取得エラー:', error)
      return []
    }
  }

  const isFollowing = async (userId: string): Promise<boolean> => {
    if (!user) return false
    try {
      return await isUserFollowing(user.id, userId)
    } catch (error) {
      console.error('フォロー状態確認エラー:', error)
      return false
    }
  }

  const likePost = async (postId: string): Promise<boolean> => {
    if (!user) return false
    try {
      await createLike(user.id, postId)
      return true
    } catch (error) {
      console.error('いいねエラー:', error)
      return false
    }
  }

  const unlikePost = async (postId: string): Promise<boolean> => {
    if (!user) return false
    try {
      await deleteLike(user.id, postId)
      return true
    } catch (error) {
      console.error('いいね取り消しエラー:', error)
      return false
    }
  }

  const isLiked = async (postId: string): Promise<boolean> => {
    if (!user) return false
    try {
      return await isPostLiked(user.id, postId)
    } catch (error) {
      console.error('いいね状態確認エラー:', error)
      return false
    }
  }

  const getLikeCount = async (postId: string): Promise<number> => {
    try {
      return await getLikeCountByPostId(postId)
    } catch (error) {
      console.error('いいね数取得エラー:', error)
      return 0
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      users,
      login,
      logout,
      register,
      followUser,
      unfollowUser,
      getFollowingUsers,
      isFollowing,
      likePost,
      unlikePost,
      isLiked,
      getLikeCount
    }}>
      {children}
    </AuthContext.Provider>
  )
} 