import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getPost, updatePost } from '../utils/indexedDB'
import { Post } from '../types'

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [post, setPost] = useState<Post | null>(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()

  // 投稿データを取得
  useEffect(() => {
    const loadPost = async () => {
      if (!id) return

      try {
        const postData = await getPost(id)
        if (postData) {
          setPost(postData)
          setContent(postData.content)
        } else {
          alert('投稿が見つかりません')
          navigate('/posts')
        }
      } catch (error) {
        console.error('投稿の取得に失敗しました:', error)
        alert('投稿の取得に失敗しました')
        navigate('/posts')
      } finally {
        setLoading(false)
      }
    }
    loadPost()
  }, [id, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user || !post) return

    // 自分の投稿のみ編集可能
    if (user.id !== post.userId) {
      alert('自分の投稿のみ編集できます')
      navigate('/posts')
      return
    }

    if (!content.trim()) {
      alert('投稿内容を入力してください')
      return
    }

    setSaving(true)
    try {
      await updatePost({
        ...post,
        content: content.trim()
      })
      navigate('/posts', { replace: true })
    } catch (error) {
      console.error('投稿の更新に失敗しました:', error)
      alert('投稿の更新に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div>読み込み中...</div>
  }

  if (!post) {
    return <div>投稿が見つかりません</div>
  }

  return (
    <div>
      <h1>投稿編集</h1>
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
        <button type="submit" disabled={saving}>
          {saving ? '更新中...' : '更新する'}
        </button>
      </form>
      <button onClick={() => navigate('/posts')}>
        投稿一覧に戻る
      </button>
    </div>
  )
}

export default EditPost 