import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { User } from '../types'

const Users: React.FC = () => {
  const navigate = useNavigate()
  const { user, users, followUser, unfollowUser, isFollowing } = useAuth()
  const [followingStatus, setFollowingStatus] = useState<{ [key: string]: boolean }>({})
  const [loading, setLoading] = useState(true)

  // フォロー状態を取得
  useEffect(() => {
    const loadFollowingStatus = async () => {
      if (!user) return

      const status: { [key: string]: boolean } = {}
      for (const targetUser of users) {
        if (targetUser.id !== user.id) {
          status[targetUser.id] = await isFollowing(targetUser.id)
        }
      }
      setFollowingStatus(status)
      setLoading(false)
    }

    if (users.length > 0) {
      loadFollowingStatus()
    }
  }, [user, users, isFollowing])

  // フォロー/アンフォローハンドラー
  const handleFollowToggle = async (targetUserId: string) => {
    if (!user) return

    const isCurrentlyFollowing = followingStatus[targetUserId]

    try {
      let success: boolean
      if (isCurrentlyFollowing) {
        success = await unfollowUser(targetUserId)
      } else {
        success = await followUser(targetUserId)
      }

      if (success) {
        setFollowingStatus(prev => ({
          ...prev,
          [targetUserId]: !isCurrentlyFollowing
        }))
      } else {
        alert(isCurrentlyFollowing ? 'アンフォローに失敗しました' : 'フォローに失敗しました')
      }
    } catch (error) {
      console.error('フォロー操作エラー:', error)
      alert('操作に失敗しました')
    }
  }

  if (!user) {
    return (
      <div>
        <h1>ユーザー一覧</h1>
        <p>ログインが必要です</p>
        <button onClick={() => navigate('/users/login')}>
          ログイン
        </button>
      </div>
    )
  }

  if (loading) {
    return <div>読み込み中...</div>
  }

  return (
    <div>
      <h1>ユーザー一覧</h1>
      <button onClick={() => navigate('/posts')}>
        投稿一覧に戻る
      </button>

      <div style={{ marginTop: '20px' }}>
        {users.length === 0 ? (
          <p>ユーザーがいません</p>
        ) : (
          users
            .filter(targetUser => targetUser.id !== user.id) // 自分を除外
            .map((targetUser) => (
              <div key={targetUser.id} style={{
                border: '1px solid #ccc',
                padding: '10px',
                margin: '10px 0',
                borderRadius: '5px'
              }}>
                <div>
                  <h3>{targetUser.username}</h3>
                  <p>メール: {targetUser.email}</p>
                </div>
                <div>
                  <button
                    onClick={() => handleFollowToggle(targetUser.id)}
                    style={{
                      backgroundColor: followingStatus[targetUser.id] ? '#dc3545' : '#007bff',
                      color: 'white',
                      border: 'none',
                      padding: '5px 10px',
                      borderRadius: '3px',
                      cursor: 'pointer'
                    }}
                  >
                    {followingStatus[targetUser.id] ? 'アンフォロー' : 'フォロー'}
                  </button>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  )
}

export default Users 