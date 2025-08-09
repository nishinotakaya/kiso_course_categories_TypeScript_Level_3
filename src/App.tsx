import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Posts from './posts'
import NewPost from './posts/new'
import EditPost from './posts/edit'
import Users from './users'
import Register from './users/register'
import Login from './users/login'
import { AuthProvider } from './contexts/AuthContext'
import Navigation from './components/Navigation'
import { Suspense } from 'react'

function AppContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div style={{ width: '100%', overflow: 'hidden' }}>
        <Navigation />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/posts/new" element={<NewPost />} />
          <Route path="/posts/edit/:id" element={<EditPost />} />
          <Route path="/users" element={<Users />} />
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
