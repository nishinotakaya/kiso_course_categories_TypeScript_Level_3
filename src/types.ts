// アプリケーション全体で使用する型定義

export interface User {
  id: string
  username: string
  email: string
  password: string
}

export interface Post {
  id: string
  content: string
  userId: string
  username: string
  createdAt: Date
  updatedAt: Date
}

export interface Follow {
  id: string
  followerId: string  // フォローする人のID
  followingId: string // フォローされる人のID
  createdAt: Date
}

export interface Like {
  id: string
  userId: string     // いいねを押した人のID
  postId: string     // いいねされた投稿のID
  createdAt: Date
}

export interface AuthContextType {
  user: User | null
  users: User[]
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (username: string, email: string, password: string) => Promise<boolean>
  followUser: (userId: string) => Promise<boolean>
  unfollowUser: (userId: string) => Promise<boolean>
  getFollowingUsers: () => Promise<string[]>
  isFollowing: (userId: string) => Promise<boolean>
  likePost: (postId: string) => Promise<boolean>
  unlikePost: (postId: string) => Promise<boolean>
  isLiked: (postId: string) => Promise<boolean>
  getLikeCount: (postId: string) => Promise<number>
} 