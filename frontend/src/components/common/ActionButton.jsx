import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './ActionButton.css'

export default function ActionButton({ to, children = '전체보기', compact = false }) {
  return (
    <Link className={`section-action ${compact ? 'section-action--compact' : ''}`} to={to}>
      <span>{children}</span>
      <ArrowRight size={15} strokeWidth={2.2} />
    </Link>
  )
}
