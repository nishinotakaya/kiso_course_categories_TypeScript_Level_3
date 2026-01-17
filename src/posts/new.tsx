import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { savePost } from '../utils/indexedDB'
import PostForm from '../components/PostForm'

const NewPost: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleSubmit = async (content: string) => {
    if (!user) {
      alert('ログインが必要です')
      navigate('/users/login')
      return
    }

    setLoading(true)
    try {
      await savePost({
        content,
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

  const handleCancel = () => {
    navigate('/posts')
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h1>新規投稿</h1>
      <PostForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        submitLabel="投稿する"
        isLoading={loading}
      />
    </div>
  )
}

export default NewPost 