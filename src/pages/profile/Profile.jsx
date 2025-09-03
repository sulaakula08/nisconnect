import { useParams } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import './Profile.css'

export default function Profile() {
  const { id } = useParams()
  const users = useAppStore(s => s.users)
  const currentUserId = useAppStore(s => s.currentUserId)
  const toggleFollow = useAppStore(s => s.toggleFollow)
  const follows = useAppStore(s => s.follows)

  const user = users.find(u => u.id === id)
  const mine = users.find(u => u.id === currentUserId)
  const isFollowing = new Set(follows[currentUserId] || []).has(id)

  if (!user) return <main className="container"><p>User not found.</p></main>

  return (
    <main className="container narrow">
      <div className="profile">
        {user.avatarUrl ? (
          <img className="avatar" src={user.avatarUrl} alt={user.name} />
        ) : (
          <div className="avatar" />
        )}
        <div className="info">
          <h2>{user.name}</h2>
          <p>@{user.handle}</p>
        </div>
        {mine && mine.id !== user.id && (
          <button className="btn" onClick={() => toggleFollow(user.id)}>
            {isFollowing ? 'Unfollow' : 'Follow'}
          </button>
        )}
      </div>
    </main>
  )
}


