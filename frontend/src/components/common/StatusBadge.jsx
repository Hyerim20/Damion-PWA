import './StatusBadge.css'
export default function StatusBadge({ tone = 'blue', children }) {
  return <span className={`status-badge status-badge--${tone}`}>{children}</span>
}
