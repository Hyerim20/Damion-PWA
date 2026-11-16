import { ChevronLeft, ChevronRight, Heart, UsersRound, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { useAppState } from '../../state/AppStateContext'
import './EventCarousel.css'

const money = (n) => (!n ? '무료' : `${n.toLocaleString('ko-KR')}원`)
const shortDate = (v) =>
  new Intl.DateTimeFormat('ko-KR', { month: '2-digit', day: '2-digit' })
    .format(new Date(v))
    .replace(/\. /g, '.')
    .replace(/\.$/, '')
const lifecycleText = (event) =>
  event.status === 'ALWAYS'
    ? '상시 진행'
    : event.status === 'SCHEDULED'
      ? `신청 시작 ${shortDate(event.applyStartAt)}`
      : event.status === 'CLOSED'
        ? '신청 마감'
        : `신청 마감 ${shortDate(event.applyEndAt)}`
const imageByTitle = {
  MT: '/assets/home/event-mt.webp',
  개강파티: '/assets/home/event-party.webp',
  간식행사: '/assets/home/event-snack.webp',
  '학생회비 납부': '/assets/home/event-fee.webp',
  '과잠 공동구매': '/assets/home/survey-jacket.png',
}

export default function EventCarousel({ events = [] }) {
  const ref = useRef(null)
  const { isFavorite, toggleFavorite } = useAppState()
  const scroll = (dir) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector('.event-card')
    const step = (card?.getBoundingClientRect().width || 280) + 12
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  return (
    <div className="event-carousel-shell">
      <button
        className="event-carousel-edge event-carousel-edge--left"
        onClick={() => scroll(-1)}
        aria-label="이전 이벤트"
      >
        <ChevronLeft size={21} />
      </button>
      <div className="event-carousel" ref={ref}>
        {events.map((event) => {
          const image = imageByTitle[event.title] || event.imageUrl
          const liked = isFavorite(event.id)
          return (
            <article className="event-card" key={event.id}>
              <Link className="event-card__link" to={`/events/${event.id}`}>
                <div
                  className="event-card__image"
                  style={{
                    backgroundImage: `linear-gradient(180deg,rgba(2,10,25,.02),rgba(2,10,25,.72)),url(${image})`,
                  }}
                >
                  <span
                    className={`event-badge ${event.title === '간식행사' ? 'event-badge--orange' : ''}`}
                  >
                    {event.badgeLabel}
                  </span>
                  <div className="event-card__copy">
                    <h3>{event.title}</h3>
                    <p>
                      {shortDate(event.startAt)} ~ {shortDate(event.endAt)}
                    </p>
                    <small>{event.location}</small>
                  </div>
                  <div className="event-price">
                    {event.paidPrice > 0 ? (
                      <>
                        <span>납부자 {money(event.paidPrice)}</span>
                        <b>미납부자 {money(event.unpaidPrice)}</b>
                      </>
                    ) : event.title === '학생회비 납부' ? (
                      <span>학생회비 납부자만 참여</span>
                    ) : (
                      <span>{money(0)}</span>
                    )}
                  </div>
                </div>
                <footer>
                  <span>
                    <UsersRound size={13} />{' '}
                    {event.capacity ? `정원 ${event.capacity}명` : '상시 신청 가능'}
                  </span>
                  <span>
                    <Clock3 size={13} /> {lifecycleText(event)}
                  </span>
                </footer>
              </Link>
              <button
                className={`heart ${liked ? 'heart--active' : ''}`}
                onClick={async () => {
                  try {
                    await toggleFavorite(event.id)
                  } catch (e) {
                    alert(e.message)
                  }
                }}
                aria-label={liked ? '관심 이벤트 취소' : '관심 이벤트 등록'}
              >
                <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
              </button>
            </article>
          )
        })}
      </div>
      <button
        className="event-carousel-edge event-carousel-edge--right"
        onClick={() => scroll(1)}
        aria-label="다음 이벤트"
      >
        <ChevronRight size={21} />
      </button>
    </div>
  )
}
