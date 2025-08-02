import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const Posts: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // 投稿の配列
  const posts = [
    { id: 1, content: "最初の投稿" },
    { id: 2, content: "2番目の投稿" },
    { id: 3, content: "3番目の投稿" }
  ]

  return (
    <div>
      <h1>投稿一覧</h1>
      {location.pathname === '/posts' && (
        <button onClick={() => navigate('/posts/new')}>
          新規投稿
        </button>
      )}

      <div>
        {posts.map((post) => (
          <div key={post.id}>
            <p>{post.content}</p>
            <button onClick={() => navigate(`/posts/edit/${post.id}`)}>
              編集
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Posts 