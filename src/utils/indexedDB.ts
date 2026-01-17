// IndexedDBのユーティリティ関数
import { Post, User, Follow, Like } from '../types'

const DB_NAME = 'PostsAppDB'
const DB_VERSION = 3

let dbInstance: IDBDatabase | null = null

// データベースの初期化
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    // 既に初期化済みの場合はそれを返す
    if (dbInstance) {
      resolve(dbInstance)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      dbInstance = request.result
      resolve(dbInstance)
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result

      // 投稿ストアの作成
      if (!db.objectStoreNames.contains('posts')) {
        const postsStore = db.createObjectStore('posts', { keyPath: 'id' })
        postsStore.createIndex('userId', 'userId', { unique: false })
        postsStore.createIndex('createdAt', 'createdAt', { unique: false })
      }

      // ユーザーストアの作成
      if (!db.objectStoreNames.contains('users')) {
        const usersStore = db.createObjectStore('users', { keyPath: 'id' })
        usersStore.createIndex('email', 'email', { unique: true })
      }

      // フォローストアの作成
      if (!db.objectStoreNames.contains('follows')) {
        const followsStore = db.createObjectStore('follows', { keyPath: 'id' })
        followsStore.createIndex('followerId', 'followerId', { unique: false })
        followsStore.createIndex('followingId', 'followingId', { unique: false })
        followsStore.createIndex('followerFollowing', ['followerId', 'followingId'], { unique: true })
      }

      // いいねストアの作成
      if (!db.objectStoreNames.contains('likes')) {
        const likesStore = db.createObjectStore('likes', { keyPath: 'id' })
        likesStore.createIndex('userId', 'userId', { unique: false })
        likesStore.createIndex('postId', 'postId', { unique: false })
        likesStore.createIndex('userPost', ['userId', 'postId'], { unique: true })
      }
    }
  })
}

// データベースインスタンスを取得（初期化済みの場合）
const getDB = (): Promise<IDBDatabase> => {
  if (dbInstance) {
    return Promise.resolve(dbInstance)
  }
  return initDB()
}

// 投稿の保存
export const savePost = async (post: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const db = await getDB()
  const transaction = db.transaction(['posts'], 'readwrite')
  const store = transaction.objectStore('posts')

  const newPost: Post = {
    ...post,
    id: Date.now().toString(),
    createdAt: new Date(),
    updatedAt: new Date()
  }

  return new Promise((resolve, reject) => {
    const request = store.add(newPost)
    request.onsuccess = () => resolve(newPost.id)
    request.onerror = () => reject(request.error)
  })
}

// 投稿の更新
export const updatePost = async (post: Post): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['posts'], 'readwrite')
  const store = transaction.objectStore('posts')

  const updatedPost: Post = {
    ...post,
    updatedAt: new Date()
  }

  return new Promise((resolve, reject) => {
    const request = store.put(updatedPost)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

// 投稿の取得
export const getPost = async (id: string): Promise<Post | null> => {
  const db = await getDB()
  const transaction = db.transaction(['posts'], 'readonly')
  const store = transaction.objectStore('posts')

  return new Promise((resolve, reject) => {
    const request = store.get(id)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}

// 全投稿の取得
export const getAllPosts = async (userId?: string): Promise<Post[]> => {
  const db = await getDB()

  if (userId) {
    // フォロー中のユーザーの投稿のみを取得
    const transaction = db.transaction(['posts', 'follows'], 'readonly')
    const postsStore = transaction.objectStore('posts')
    const followsStore = transaction.objectStore('follows')
    const followsIndex = followsStore.index('followerId')

    return new Promise((resolve, reject) => {
      // まずフォロー中のユーザーIDを取得
      const followsRequest = followsIndex.getAll(userId)
      followsRequest.onsuccess = () => {
        const follows: Follow[] = followsRequest.result
        const followingUserIds = follows.map(follow => follow.followingId)

        // 次に全投稿を取得してフィルタリング
        const postsRequest = postsStore.getAll()
        postsRequest.onsuccess = () => {
          let posts = postsRequest.result.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          // 自分の投稿とフォロー中ユーザーの投稿を表示
          posts = posts.filter(post =>
            post.userId === userId || followingUserIds.includes(post.userId)
          )
          resolve(posts)
        }
        postsRequest.onerror = () => reject(postsRequest.error)
      }
      followsRequest.onerror = () => reject(followsRequest.error)
    })
  } else {
    // 全投稿を取得
    const transaction = db.transaction(['posts'], 'readonly')
    const store = transaction.objectStore('posts')

    return new Promise((resolve, reject) => {
      const request = store.getAll()
      request.onsuccess = () => {
        const posts = request.result.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        resolve(posts)
      }
      request.onerror = () => reject(request.error)
    })
  }
}

// 投稿の削除
export const deletePost = async (id: string): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['posts'], 'readwrite')
  const store = transaction.objectStore('posts')

  return new Promise((resolve, reject) => {
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

// ユーザーの保存
export const saveUser = async (user: Omit<User, 'id'>): Promise<string> => {
  const db = await getDB()
  const transaction = db.transaction(['users'], 'readwrite')
  const store = transaction.objectStore('users')

  const newUser: User = {
    ...user,
    id: Date.now().toString()
  }

  return new Promise((resolve, reject) => {
    const request = store.add(newUser)
    request.onsuccess = () => resolve(newUser.id)
    request.onerror = () => reject(request.error)
  })
}

// ユーザーの取得（メールアドレスで）
export const getUserByEmail = async (email: string): Promise<User | null> => {
  const db = await getDB()
  const transaction = db.transaction(['users'], 'readonly')
  const store = transaction.objectStore('users')
  const index = store.index('email')

  return new Promise((resolve, reject) => {
    const request = index.get(email)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}

// 全ユーザーの取得
export const getAllUsers = async (): Promise<User[]> => {
  const db = await getDB()
  const transaction = db.transaction(['users'], 'readonly')
  const store = transaction.objectStore('users')

  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// フォローの作成
export const createFollow = async (followerId: string, followingId: string): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['follows'], 'readwrite')
  const store = transaction.objectStore('follows')

  const follow: Follow = {
    id: `${followerId}-${followingId}-${Date.now()}`,
    followerId,
    followingId,
    createdAt: new Date()
  }

  return new Promise((resolve, reject) => {
    const request = store.add(follow)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

// フォローの削除
export const deleteFollow = async (followerId: string, followingId: string): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['follows'], 'readwrite')
  const store = transaction.objectStore('follows')
  const index = store.index('followerFollowing')

  return new Promise((resolve, reject) => {
    const request = index.getKey([followerId, followingId])
    request.onsuccess = () => {
      const key = request.result
      if (key) {
        const deleteRequest = store.delete(key)
        deleteRequest.onsuccess = () => resolve()
        deleteRequest.onerror = () => reject(deleteRequest.error)
      } else {
        resolve() // 既に削除されている場合
      }
    }
    request.onerror = () => reject(request.error)
  })
}

// ユーザーがフォローしているユーザーIDの一覧を取得
export const getFollowingUserIds = async (userId: string): Promise<string[]> => {
  const db = await getDB()
  const transaction = db.transaction(['follows'], 'readonly')
  const store = transaction.objectStore('follows')
  const index = store.index('followerId')

  return new Promise((resolve, reject) => {
    const request = index.getAll(userId)
    request.onsuccess = () => {
      const follows: Follow[] = request.result
      const followingIds = follows.map(follow => follow.followingId)
      resolve(followingIds)
    }
    request.onerror = () => reject(request.error)
  })
}

// ユーザーが特定のユーザーをフォローしているかチェック
export const isUserFollowing = async (followerId: string, followingId: string): Promise<boolean> => {
  const db = await getDB()
  const transaction = db.transaction(['follows'], 'readonly')
  const store = transaction.objectStore('follows')
  const index = store.index('followerFollowing')

  return new Promise((resolve, reject) => {
    const request = index.get([followerId, followingId])
    request.onsuccess = () => resolve(!!request.result)
    request.onerror = () => reject(request.error)
  })
}

// いいねの作成
export const createLike = async (userId: string, postId: string): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['likes'], 'readwrite')
  const store = transaction.objectStore('likes')

  const like: Like = {
    id: `${userId}-${postId}-${Date.now()}`,
    userId,
    postId,
    createdAt: new Date()
  }

  return new Promise((resolve, reject) => {
    const request = store.add(like)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

// いいねの削除
export const deleteLike = async (userId: string, postId: string): Promise<void> => {
  const db = await getDB()
  const transaction = db.transaction(['likes'], 'readwrite')
  const store = transaction.objectStore('likes')
  const index = store.index('userPost')

  return new Promise((resolve, reject) => {
    const request = index.getKey([userId, postId])
    request.onsuccess = () => {
      const key = request.result
      if (key) {
        const deleteRequest = store.delete(key)
        deleteRequest.onsuccess = () => resolve()
        deleteRequest.onerror = () => reject(deleteRequest.error)
      } else {
        resolve() // 既に削除されている場合
      }
    }
    request.onerror = () => reject(request.error)
  })
}

// 投稿のいいね数を取得
export const getLikeCountByPostId = async (postId: string): Promise<number> => {
  const db = await getDB()
  const transaction = db.transaction(['likes'], 'readonly')
  const store = transaction.objectStore('likes')
  const index = store.index('postId')

  return new Promise((resolve, reject) => {
    const request = index.count(postId)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// ユーザーが特定の投稿にいいねしているかチェック
export const isPostLiked = async (userId: string, postId: string): Promise<boolean> => {
  const db = await getDB()
  const transaction = db.transaction(['likes'], 'readonly')
  const store = transaction.objectStore('likes')
  const index = store.index('userPost')

  return new Promise((resolve, reject) => {
    const request = index.get([userId, postId])
    request.onsuccess = () => resolve(!!request.result)
    request.onerror = () => reject(request.error)
  })
} 