// components/UserCard.tsx
import { User } from '@/types/user';

export default function UserCard({ user }: { user: User }) {
  return (
    <div className="user-card">
      <div className="card-header">
        <div className="card-title">{user.name}</div>
        <span className={`card-status status-${user.status}`}>{user.status}</span>
      </div>
      <div className="card-field"><strong>Email:</strong> {user.email}</div>
      <div className="card-field"><strong>Role:</strong> {user.userType}</div>
      <div className="card-field"><strong>Joined:</strong> {user.createdAt.toString()}</div>
      {/* Edit/Delete buttons */}
    </div>
  );
}