import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './CalendarPage.css'

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()
const routeFor = (item) =>
  item.type === 'EVENT'
    ? `/events/${item.linkedEntityId}`
    : item.type === 'SURVEY'
      ? `/surveys/${item.linkedEntityId}`
      : item.type === 'PAYMENT'
        ? '/spending'
        : '/calendar'
const toneFor = (t) =>
  t === 'EVENT' ? 'blue' : t === 'SURVEY' ? 'orange' : t === 'PAYMENT' ? 'green' : 'gray'
const typeLabel = (t) =>
  t === 'EVENT' ? '행사' : t === 'SURVEY' ? '설문' : t === 'PAYMENT' ? '회비' : '일정'

export default function CalendarPage() {
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(
    new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  )
  const { calendarItems, loadCalendarMonth } = useAppState()
  const year = month.getFullYear(),
    m = month.getMonth()
  useEffect(() => {
    loadCalendarMonth(year, m + 1).catch(() => {})
  }, [year, m])

  const cells = useMemo(() => {
    const first = new Date(year, m, 1)
    const gridStart = new Date(year, m, 1 - first.getDay())
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart)
      d.setDate(gridStart.getDate() + i)
      return d
    })
  }, [year, m])

  const itemsByDay = useMemo(() => {
    const map = new Map()
    calendarItems.forEach((item) => {
      const d = new Date(item.startsAt)
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      map.set(key, [...(map.get(key) || []), item])
    })
    return map
  }, [calendarItems])
  const keyOf = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  const selectedItems = itemsByDay.get(keyOf(selected)) || []

  const moveMonth = (delta) => {
    const next = new Date(year, m + delta, 1)
    setMonth(next)
    if (next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth())
      setSelected(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    else setSelected(new Date(next.getFullYear(), next.getMonth(), 1))
  }
  const selectDate = (date) => {
    setSelected(date)
    if (date.getMonth() !== m || date.getFullYear() !== year)
      setMonth(new Date(date.getFullYear(), date.getMonth(), 1))
  }

  return (
    <UserPageShell>
      <PageTitle
        title="캘린더"
        description="이벤트, 설문, 회비 및 학생회 일정을 한눈에 확인하세요."
      />
      <div className="calendar-page-layout">
        <section className="content-card full-calendar-card">
          <div className="full-calendar__top">
            <button onClick={() => moveMonth(-1)} aria-label="이전 달">
              <ChevronLeft />
            </button>
            <h2>
              {year}년 {m + 1}월
            </h2>
            <button onClick={() => moveMonth(1)} aria-label="다음 달">
              <ChevronRight />
            </button>
          </div>
          <div className="calendar-legend">
            <span>
              <i className="cal-dot cal-dot--event" />
              이벤트
            </span>
            <span>
              <i className="cal-dot cal-dot--survey" />
              설문
            </span>
            <span>
              <i className="cal-dot cal-dot--payment" />
              회비
            </span>
            <span>
              <i className="cal-dot cal-dot--manual" />
              일정
            </span>
          </div>
          <div className="full-calendar__weekdays">
            {['일', '월', '화', '수', '목', '금', '토'].map((x, i) => (
              <span className={i === 0 ? 'sun' : i === 6 ? 'sat' : ''} key={x}>
                {x}
              </span>
            ))}
          </div>
          <div className="full-calendar__days">
            {cells.map((date, i) => {
              const current = date.getMonth() === m && date.getFullYear() === year
              const isToday = sameDay(date, today),
                isSelected = sameDay(date, selected)
              const dayItems = itemsByDay.get(keyOf(date)) || []
              return (
                <button
                  key={`${keyOf(date)}-${i}`}
                  className={`${current ? '' : 'other-month'} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectDate(date)}
                >
                  <span className="calendar-day-number">{date.getDate()}</span>
                  <div className="calendar-entry-list">
                    {dayItems.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className={`calendar-entry calendar-entry--${item.type.toLowerCase()}`}
                        title={item.title}
                      >
                        <i />
                        {item.title}
                      </div>
                    ))}
                    {dayItems.length > 3 && (
                      <div className="calendar-entry-more">+{dayItems.length - 3}개</div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </section>
        <aside className="content-card selected-schedule-card">
          <div className="content-card__header">
            <h2>
              {selected.getMonth() + 1}월 {selected.getDate()}일 일정
            </h2>
          </div>
          <div className="content-card__body">
            {selectedItems.length === 0 ? (
              <div className="calendar-empty">등록된 일정이 없습니다.</div>
            ) : (
              selectedItems.map((item) => (
                <Link className="calendar-schedule-row" to={routeFor(item)} key={item.id}>
                  <div>
                    <StatusBadge tone={toneFor(item.type)}>{typeLabel(item.type)}</StatusBadge>
                    <strong>{item.title}</strong>
                    <span>
                      {new Date(item.startsAt).toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <b>상세 보기 →</b>
                </Link>
              ))
            )}
          </div>
        </aside>
      </div>
    </UserPageShell>
  )
}
