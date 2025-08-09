import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { savePost } from '../utils/indexedDB'

const NewPost: React.FC = () => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      alert('ログインが必要です')
      navigate('/users/login')
      return
    }

    if (!content.trim()) {
      alert('投稿内容を入力してください')
      return
    }

    setLoading(true)
    try {
      await savePost({
        content: content.trim(),
        userId: user.id,
        username: user.username
      })
      // 投稿一覧に戻る際に確実に更新されるようにする
      navigate('/posts', { replace: true })
    } catch (error) {
      console.error('投稿の保存に失敗しました:', error)
      alert('投稿の保存に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>新規投稿</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="content">投稿内容:</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="投稿内容を入力してください"
            rows={5}
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? '投稿中...' : '投稿する'}
        </button>
      </form>
      <button onClick={() => navigate('/posts')}>
        投稿一覧に戻る
      </button>
    </div>
  )
}

export default NewPost 