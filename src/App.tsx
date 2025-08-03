import './App.css'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Posts from './posts'
import NewPost from './posts/new'
import EditPost from './posts/edit'
import Register from './users/register'
import Login from './users/login'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { Suspense } from 'react'

function AppContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div>
        <Navigation />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/posts/new" element={<NewPost />} />
          <Route path="/posts/edit/:id" element={<EditPost />} />
          <Route path="/users/register" element={<Register />} />
          <Route path="/users/login" element={<Login />} />
        </Routes>
      </div>
    </Suspense>
  )
}

function Navigation() {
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
      <nav>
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
      </nav>
    )
  } catch (error) {
    console.error('Navigation error:', error)
    return <div>Navigation Error</div>
  }
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  )
}

export default App
