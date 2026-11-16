import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import './MiniCalendar.css'

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()
const routeFor = (item) => {
  if (item.type === 'EVENT' && item.linkedEntityId) return `/events/${item.linkedEntityId}`
  if (item.type === 'SURVEY' && item.linkedEntityId) return `/surveys/${item.linkedEntityId}`
  if (item.type === 'PAYMENT') return '/spending'
  return '/calendar'
}
const dotClass = (type) => `schedule-dot schedule-dot--${String(type || 'MANUAL').toLowerCase()}`

export default function MiniCalendar({ items = [], monthDate, onChangeMonth }) {
  const today = new Date()
  const year = monthDate.getFullYear(),
    month = monthDate.getMonth()
  const initialSelected = () =>
    monthDate.getFullYear() === today.getFullYear() && monthDate.getMonth() === today.getMonth()
      ? today.getDate()
      : 1
  const [selected, setSelected] = useState(initialSelected)

  useEffect(
    () =>
      setSelected(
        monthDate.getFullYear() === today.getFullYear() && monthDate.getMonth() === today.getMonth()
          ? today.getDate()
          : 1,
      ),
    [year, month],
  )

  const firstDay = new Date(year, month, 1).getDay()
  const lastDate = new Date(year, month + 1, 0).getDate()
  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: lastDate }, (_, i) => i + 1),
  ]
  const marked = useMemo(() => new Set(items.map((i) => new Date(i.startsAt).getDate())), [items])
  const selectedDate = selected ? new Date(year, month, selected) : null
  const visible = selectedDate
    ? items.filter((item) => sameDay(new Date(item.startsAt), selectedDate))
    : items.slice(0, 4)

  const move = (delta) => {
    const next = new Date(year, month + delta, 1)
    onChangeMonth?.(next)
  }

  return (
    <div className="mini-calendar-wrap">
      <div className="mini-calendar">
        <div className="mini-calendar__top">
          <button onClick={() => move(-1)} aria-label="이전 달">
            <ChevronLeft size={16} />
          </button>
          <strong>
            {year}년 {month + 1}월
          </strong>
          <button onClick={() => move(1)} aria-label="다음 달">
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="weekdays">
          {['일', '월', '화', '수', '목', '금', '토'].map((x, i) => (
            <span className={i === 0 ? 'sun' : i === 6 ? 'sat' : ''} key={x}>
              {x}
            </span>
          ))}
        </div>
        <div className="days">
          {cells.map((d, i) => {
            const isToday = d && sameDay(new Date(year, month, d), today)
            const isSelected = Boolean(d) && d === selected
            return (
              <button
                disabled={!d}
                onClick={() => d && setSelected(d)}
                key={i}
                className={`${isToday ? 'today' : ''} ${marked.has(d) ? 'marked' : ''} ${isSelected ? 'selected' : ''}`}
              >
                {d}
              </button>
            )
          })}
        </div>
      </div>
      <div className="schedule-panel">
        <div className="schedule-panel__label">
          {selected ? `${month + 1}월 ${selected}일 일정` : '주요 일정'}
        </div>
        <div className="schedule-list">
          {visible.length === 0 && <div className="schedule-empty">등록된 일정이 없습니다.</div>}
          {visible.map((item) => {
            const d = new Date(item.startsAt)
            return (
              <Link to={routeFor(item)} key={item.id} className="schedule-item">
                <i className={dotClass(item.type)} />
                <span className="schedule-item__date">
                  {String(d.getMonth() + 1).padStart(2, '0')}.{String(d.getDate()).padStart(2, '0')}
                </span>
                <span className="schedule-item__title">{item.title}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
