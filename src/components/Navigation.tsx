import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Navigation: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // パス名の安全な取得
  const currentPath = location?.pathname || '/'

  // エラーハンドリング
  try {
    return (
      <header>
        {currentPath !== '/posts' && currentPath !== '/' && currentPath !== '/users/login' && currentPath !== '/users/register' && (
          <button onClick={() => navigate('/posts')}>投稿一覧</button>
        )}
        {currentPath !== '/' && currentPath !== '/users/login' && currentPath !== '/users/register' && (
          <button onClick={() => navigate('/users/login')}>ユーザーログイン</button>
        )}
        {user && (
          <div>
            <span>ようこそ、{user.username}さん</span>
            <button onClick={handleLogout}>ログアウト</button>
          </div>
        )}
      </header>
    )
  } catch (error) {
    console.error('Navigation error:', error)
    return <div>Navigation Error</div>
  }
}

export default Navigation 