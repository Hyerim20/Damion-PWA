import { Inbox } from 'lucide-react'
import './EmptyState.css'
export default function EmptyState({ title = '표시할 내용이 없습니다.', description }) {
  return (
    <div className="empty-state">
      <Inbox size={30} />
      <strong>{title}</strong>
      {description && <p>{description}</p>}
    </div>
  )
}
