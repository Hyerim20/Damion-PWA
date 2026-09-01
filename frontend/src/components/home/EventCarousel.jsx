import { ChevronLeft, ChevronRight, Heart, UsersRound, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRef } from 'react'
import './EventCarousel.css'

const money = n => !n ? '무료' : `${n.toLocaleString('ko-KR')}원`
const shortDate = v => new Intl.DateTimeFormat('ko-KR',{month:'2-digit',day:'2-digit'}).format(new Date(v)).replaceAll(' ','')

export default function EventCarousel({ events }){
  const ref=useRef(null)
  const scroll = dir => ref.current?.scrollBy({left:dir*420,behavior:'smooth'})
  return <div className="event-carousel-shell">
    <div className="event-carousel-tools"><button onClick={()=>scroll(-1)}><ChevronLeft size={18}/></button><button onClick={()=>scroll(1)}><ChevronRight size={18}/></button></div>
    <div className="event-carousel" ref={ref}>{events.map(event=><Link className="event-card" to={`/events/${event.id}`} key={event.id}>
      <div className="event-card__image" style={{backgroundImage:`linear-gradient(180deg,rgba(2,10,25,.04),rgba(2,10,25,.78)), url(${event.imageUrl})`}}>
        <span className="event-badge">{event.badgeLabel}</span><button className="heart" onClick={e=>e.preventDefault()} aria-label="관심 이벤트"><Heart size={23}/></button>
        <div className="event-card__copy"><h3>{event.title}</h3><p>{shortDate(event.startAt)} ~ {shortDate(event.endAt)}</p><small>{event.location}</small></div>
        <div className="event-price">{event.paidPrice>0?<><span>납부자 {money(event.paidPrice)}</span><b>미납부자 {money(event.unpaidPrice)}</b></>:<span>{money(0)}</span>}</div>
      </div>
      <footer><span><UsersRound size={14}/> {event.capacity ? `정원 ${event.capacity}명` : '상시 신청'}</span><span><Clock3 size={14}/> 신청 마감 {shortDate(event.applyEndAt)}</span></footer>
    </Link>)}</div>
  </div>
}
