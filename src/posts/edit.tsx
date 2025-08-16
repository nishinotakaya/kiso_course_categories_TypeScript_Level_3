import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getPost, updatePost } from '../utils/indexedDB'
import { Post } from '../types'
import PostForm from '../components/PostForm'

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [post, setPost] = useState<Post | null>(null)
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

  const handleSubmit = async (content: string) => {
    if (!user || !post) return

    // 自分の投稿のみ編集可能
    if (user.id !== post.userId) {
      alert('自分の投稿のみ編集できます')
      navigate('/posts')
      return
    }

    setSaving(true)
    try {
      await updatePost({
        ...post,
        content
      })
      navigate('/posts', { replace: true })
    } catch (error) {
      console.error('投稿の更新に失敗しました:', error)
      alert('投稿の更新に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/posts')
  }

  if (loading) {
    return <div>読み込み中...</div>
  }

  if (!post) {
    return <div>投稿が見つかりません</div>
  }

  if (!user || user.id !== post.userId) {
    return <div>この投稿を編集する権限がありません</div>
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h1>投稿を編集</h1>
      <PostForm
        initialContent={post.content}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        submitLabel="更新する"
        isLoading={saving}
      />
    </div>
  )
}

export default EditPost 