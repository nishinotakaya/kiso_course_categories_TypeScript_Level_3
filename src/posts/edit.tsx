import React from 'react'
import { useParams } from 'react-router-dom'

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  return (
    <div>
      <h1>投稿編集ページ</h1>
      <p>投稿ID: {id}</p>
    </div>
  )
}

export default EditPost 