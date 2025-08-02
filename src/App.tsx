import './App.css'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Posts from './posts'
import NewPost from './posts/new'
import EditPost from './posts/edit'

function Navigation() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav>
      {location.pathname !== '/posts' && (
        <button onClick={() => navigate('/posts')}>投稿一覧</button>
      )}
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div>
        <Navigation />
        <Routes>
          <Route path="/" element={<Posts />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/posts/new" element={<NewPost />} />
          <Route path="/posts/edit/:id" element={<EditPost />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
