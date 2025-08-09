// IndexedDBのユーティリティ関数
import { Post, User } from '../types'

const DB_NAME = 'PostsAppDB'
const DB_VERSION = 1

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
export const getAllPosts = async (): Promise<Post[]> => {
  const db = await getDB()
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