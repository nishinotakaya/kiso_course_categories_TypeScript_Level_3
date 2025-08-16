import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getAllPosts, deletePost } from '../utils/indexedDB'
import { Post } from '../types'
import UserListModal from '../components/UserListModal'

const Posts: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, likePost, unlikePost, isLiked, getLikeCount } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [likeStatus, setLikeStatus] = useState<{ [key: string]: boolean }>({})
  const [likeCounts, setLikeCounts] = useState<{ [key: string]: number }>({})

  // 投稿一覧を取得
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const postsData = await getAllPosts(user?.id)
        console.log('読み込まれた投稿数:', postsData.length)
        console.log('ログインユーザー:', user?.username)
        setPosts(postsData)

        // いいね状態といいね数を取得
        if (user && postsData.length > 0) {
          const likeStatusData: { [key: string]: boolean } = {}
          const likeCountsData: { [key: string]: number } = {}

          for (const post of postsData) {
            likeStatusData[post.id] = await isLiked(post.id)
            likeCountsData[post.id] = await getLikeCount(post.id)
          }

          setLikeStatus(likeStatusData)
          setLikeCounts(likeCountsData)
        } else {
          // ログインしていない場合はいいね数のみ取得
          const likeCountsData: { [key: string]: number } = {}
          for (const post of postsData) {
            likeCountsData[post.id] = await getLikeCount(post.id)
          }
          setLikeCounts(likeCountsData)
        }
      } catch (error) {
        console.error('投稿の読み込みに失敗しました:', error)
      } finally {
        setLoading(false)
      }
    }
    loadPosts()
  }, [user, isLiked, getLikeCount, location.key]) // location.keyを追加してページ遷移時に更新

  // フォロー状態変更時の投稿再読み込み
  const refreshPosts = async () => {
    try {
      const postsData = await getAllPosts(user?.id)
      setPosts(postsData)

      // いいね状態といいね数も再取得
      if (user && postsData.length > 0) {
        const likeStatusData: { [key: string]: boolean } = {}
        const likeCountsData: { [key: string]: number } = {}

        for (const post of postsData) {
          likeStatusData[post.id] = await isLiked(post.id)
          likeCountsData[post.id] = await getLikeCount(post.id)
        }

        setLikeStatus(likeStatusData)
        setLikeCounts(likeCountsData)
      } else {
        const likeCountsData: { [key: string]: number } = {}
        for (const post of postsData) {
          likeCountsData[post.id] = await getLikeCount(post.id)
        }
        setLikeCounts(likeCountsData)
      }
    } catch (error) {
      console.error('投稿の再読み込みに失敗しました:', error)
    }
  }

  // いいね/いいね取り消しハンドラー
  const handleLikeToggle = async (postId: string) => {
    if (!user) {
      alert('ログインが必要です')
      return
    }

    const isCurrentlyLiked = likeStatus[postId]

    try {
      let success: boolean
      if (isCurrentlyLiked) {
        success = await unlikePost(postId)
      } else {
        success = await likePost(postId)
      }

      if (success) {
        // いいね状態を更新
        setLikeStatus(prev => ({
          ...prev,
          [postId]: !isCurrentlyLiked
        }))

        // いいね数を更新
        const newCount = await getLikeCount(postId)
        setLikeCounts(prev => ({
          ...prev,
          [postId]: newCount
        }))
      } else {
        alert(isCurrentlyLiked ? 'いいね取り消しに失敗しました' : 'いいねに失敗しました')
      }
    } catch (error) {
      console.error('いいね操作エラー:', error)
      alert('操作に失敗しました')
    }
  }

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

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {location.pathname === '/posts' && (
          <button onClick={() => navigate('/posts/new')}>
            新規投稿
          </button>
        )}

        <button onClick={() => setIsModalOpen(true)}>
          フォロー
        </button>

        <button onClick={() => navigate('/users')}>
          ユーザー一覧
        </button>
      </div>

      <div>
        {posts.length === 0 ? (
          <p>{user ? 'あなたとフォロー中のユーザーの投稿がありません' : '投稿がありません'}</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} style={{
              border: '1px solid #ddd',
              borderRadius: '8px',
              padding: '15px',
              marginBottom: '15px',
              backgroundColor: '#fff'
            }}>
              <div>
                <p><strong>{post.username}</strong></p>
                <p style={{
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  margin: '10px 0',
                  lineHeight: '1.5'
                }}>{post.content}</p>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  投稿日時: {new Date(post.createdAt).toLocaleString()}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={() => handleLikeToggle(post.id)}
                  style={{
                    backgroundColor: likeStatus[post.id] ? '#ff6b6b' : '#f8f9fa',
                    color: likeStatus[post.id] ? 'white' : '#333',
                    border: '1px solid #ddd',
                    padding: '5px 10px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  {likeStatus[post.id] ? '❤️' : '🤍'} {likeCounts[post.id] || 0}
                </button>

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

      <UserListModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          refreshPosts() // モーダルを閉じた時に投稿を再読み込み
        }}
      />
    </div>
  )
}

export default Posts 