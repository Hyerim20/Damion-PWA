import { Link } from 'react-router-dom'
import './NoticeList.css'

const thumbs = [
  '/assets/home/event-party.webp',
  '/assets/home/event-mt.webp',
  '/assets/home/event-snack.webp',
  '/assets/home/quick-spending.png',
]
const dateLabel = (value) =>
  new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date(value))
    .replace(/\. /g, '.')
    .replace(/\.$/, '')
const preview = (text) => {
  const value = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return value.length > 48 ? `${value.slice(0, 48)}…` : value || '학생회 주요 공지를 확인하세요.'
}

export default function NoticeList({ notices = [] }) {
  return (
    <div className="notice-list">
      {notices.slice(0, 4).map((n, i) => (
        <Link to={`/notices/${n.id}`} className="notice-row" key={n.id}>
          <span
            className={`notice-thumb ${i === 3 ? 'notice-thumb--contain' : ''}`}
            style={{ backgroundImage: `url(${n.imageUrl || thumbs[i % thumbs.length]})` }}
          />
          <div className="notice-row__copy">
            <strong>{n.title}</strong>
            <p>{preview(n.content)}</p>
          </div>
          <time>{dateLabel(n.publishedAt)}</time>
        </Link>
      ))}
    </div>
  )
}
