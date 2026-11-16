import { useMemo, useState } from 'react'
import { Heart, Search, Users, MapPin, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import { eventStatusLabel, eventStatusTone } from '../../utils/eventStatus'
import './UserPages.css'
import './EventsPage.css'

export default function EventsPage() {
  const [filter, setFilter] = useState('전체')
  const [query, setQuery] = useState('')
  const { events, isFavorite, toggleFavorite } = useAppState()
  const visible = useMemo(
    () =>
      events.filter((event) => {
        const category =
          filter === '전체' ||
          (filter === '무료'
            ? event.paidPrice === 0 && event.unpaidPrice === 0
            : filter === '유료'
              ? event.paidPrice > 0 || event.unpaidPrice > 0
              : event.status === 'ALWAYS')
        const q =
          !query ||
          `${event.title} ${event.summary} ${event.location}`
            .toLowerCase()
            .includes(query.toLowerCase())
        return category && q
      }),
    [events, filter, query],
  )
  return (
    <UserPageShell>
      <PageTitle title="이벤트" description="신청 가능한 학생회 행사와 프로그램을 확인하세요." />
      <div className="filter-bar">
        {['전체', '무료', '유료', '상시'].map((x) => (
          <button
            key={x}
            className={`filter-chip ${filter === x ? 'active' : ''}`}
            onClick={() => setFilter(x)}
          >
            {x}
          </button>
        ))}
        <label className="search-input">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이벤트 검색"
          />
          <Search size={17} />
        </label>
      </div>
      <div className="event-grid-page">
        {visible.map((event) => (
          <article className="event-list-card" key={event.id}>
            <Link to={`/events/${event.id}`} className="event-list-card__image">
              <img src={event.imageUrl} alt="" />
              <span className="event-list-card__badge">{event.badgeLabel}</span>
            </Link>
            <button
              className={`event-like ${isFavorite(event.id) ? 'active' : ''}`}
              onClick={async () => {
                try {
                  await toggleFavorite(event.id)
                } catch (e) {
                  alert(e.message)
                }
              }}
              aria-label="관심 이벤트"
            >
              <Heart size={20} fill={isFavorite(event.id) ? 'currentColor' : 'none'} />
            </button>
            <Link to={`/events/${event.id}`} className="event-list-card__body">
              <div className="event-list-card__title">
                <h3>{event.title}</h3>
                <StatusBadge tone={eventStatusTone(event.status)}>
                  {eventStatusLabel(event.status)}
                </StatusBadge>
              </div>
              <p>{event.summary}</p>
              <div className="event-list-card__meta">
                <span>
                  <MapPin size={13} />
                  {event.location}
                </span>
                <span>
                  <Users size={13} />
                  {event.capacity ? `${event.appliedCount}/${event.capacity}명` : '제한 없음'}
                </span>
                <span>
                  <Clock3 size={13} />
                  신청 마감 {new Date(event.applyEndAt).toLocaleDateString('ko-KR')}
                </span>
              </div>
              <div className="event-list-card__price">
                {event.paidPrice || event.unpaidPrice ? (
                  <>
                    <span>
                      납부자 <b>{event.paidPrice.toLocaleString()}원</b>
                    </span>
                    <span>
                      미납부자{' '}
                      <b className="red-highlight">{event.unpaidPrice.toLocaleString()}원</b>
                    </span>
                  </>
                ) : (
                  <strong>무료</strong>
                )}
              </div>
            </Link>
          </article>
        ))}
      </div>
    </UserPageShell>
  )
}
