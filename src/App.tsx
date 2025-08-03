import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Posts from './posts'
import NewPost from './posts/new'
import EditPost from './posts/edit'
import Register from './users/register'
import Login from './users/login'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { Suspense } from 'react'

function AppContent() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // ログイン画面とユーザー登録画面以外でヘッダーを表示
  const shouldShowHeader = !['/', '/users/login', '/users/register'].includes(location.pathname)

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div style={{ width: '100%', overflow: 'hidden' }}>
        {shouldShowHeader && (
          <header>
            <div>
              <button onClick={() => navigate('/posts')}>投稿一覧</button>
            </div>
            <div>
              {user ? (
                <>
                  <span style={{ color: 'white' }}>ようこそ、{user.username}さん</span>
                  <button onClick={handleLogout}>ログアウト</button>
                </>
              ) : (
                <span style={{ color: 'white' }}>ログインしていません</span>
              )}
            </div>
          </header>
        )}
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
