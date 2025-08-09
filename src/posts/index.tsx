import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getAllPosts, deletePost } from '../utils/indexedDB'
import { Post } from '../types'

const Posts: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  // 投稿一覧を取得
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const allPosts = await getAllPosts()
        setPosts(allPosts)
      } catch (error) {
        console.error('投稿の読み込みに失敗しました:', error)
      } finally {
        setLoading(false)
      }
    }
    loadPosts()
  }, [])

  // 投稿削除
  const handleDelete = async (postId: string) => {
    if (window.confirm('この投稿を削除しますか？')) {
      try {
        await deletePost(postId)
        setPosts(posts.filter(post => post.id !== postId))
      } catch (error) {
        console.error('投稿の削除に失敗しました:', error)
        alert('投稿の削除に失敗しました')
      }
    }
  }

  if (loading) {
    return <div>読み込み中...</div>
  }

  return (
    <div>
      <h1>投稿一覧</h1>
      {location.pathname === '/posts' && (
        <button onClick={() => navigate('/posts/new')}>
          新規投稿
        </button>
      )}

      <div>
        {posts.length === 0 ? (
          <p>投稿がありません</p>
        ) : (
          posts.map((post) => (
            <div key={post.id}>
              <div>
                <p><strong>{post.username}</strong></p>
                <p>{post.content}</p>
                <p>投稿日時: {new Date(post.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <button onClick={() => navigate(`/posts/edit/${post.id}`)}>
                  編集
                </button>
                {user && user.id === post.userId && (
                  <button onClick={() => handleDelete(post.id)}>
                    削除
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Posts 