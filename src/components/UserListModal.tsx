import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

interface UserListModalProps {
  isOpen: boolean
  onClose: () => void
}

const UserListModal: React.FC<UserListModalProps> = ({ isOpen, onClose }) => {
  const { user, users, followUser, unfollowUser, isFollowing } = useAuth()
  const [followingStatus, setFollowingStatus] = useState<{ [key: string]: boolean }>({})
  const [loading, setLoading] = useState(true)

  // フォロー状態を取得
  useEffect(() => {
    const loadFollowingStatus = async () => {
      if (!user || !isOpen) return

      const status: { [key: string]: boolean } = {}
      for (const targetUser of users) {
        if (targetUser.id !== user.id) {
          status[targetUser.id] = await isFollowing(targetUser.id)
        }
      }
      setFollowingStatus(status)
      setLoading(false)
    }

    if (isOpen && users.length > 0) {
      setLoading(true)
      loadFollowingStatus()
    }
  }, [user, users, isFollowing, isOpen])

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

  if (!isOpen) return null

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '10px',
        width: '80%',
        maxWidth: '500px',
        maxHeight: '80%',
        overflow: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2>ユーザー一覧</h2>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '5px 10px',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>

        {loading ? (
          <div>読み込み中...</div>
        ) : (
          <div>
            {users.length === 0 ? (
              <p>ユーザーがいません</p>
            ) : (
              users
                .filter(targetUser => targetUser.id !== user?.id) // 自分を除外
                .map((targetUser) => (
                  <div key={targetUser.id} style={{
                    border: '1px solid #ccc',
                    padding: '10px',
                    margin: '10px 0',
                    borderRadius: '5px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0' }}>{targetUser.username}</h4>
                      <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                        {targetUser.email}
                      </p>
                    </div>
                    <button
                      onClick={() => handleFollowToggle(targetUser.id)}
                      style={{
                        backgroundColor: followingStatus[targetUser.id] ? '#dc3545' : '#007bff',
                        color: 'white',
                        border: 'none',
                        padding: '5px 15px',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {followingStatus[targetUser.id] ? 'アンフォロー' : 'フォロー'}
                    </button>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserListModal 