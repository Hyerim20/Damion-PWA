import { Bot, CalendarDays, Home, ListChecks, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import './MobileBottomNav.css'

const items = [
  ['/', Home, '홈'],
  ['/events', ListChecks, '이벤트'],
  ['/calendar', CalendarDays, '캘린더'],
  ['/chatbot', Bot, 'AI 챗봇'],
  ['/mypage', UserRound, '마이'],
]

export default function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav">
      {items.map(([to, Icon, label]) => (
        <NavLink key={label} to={to} end={to === '/'}>
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
