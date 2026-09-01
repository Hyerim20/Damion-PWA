import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './MiniCalendar.css'

export default function MiniCalendar({ items = [] }){
  const now = new Date()
  const year = now.getFullYear(), month = now.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const lastDate = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({length:lastDate},(_,i)=>i+1)]
  const marked = new Set(items.map(i=>new Date(i.startsAt).getDate()))

  return <div className="mini-calendar-wrap">
    <div className="mini-calendar">
      <div className="mini-calendar__top"><button><ChevronLeft size={16}/></button><strong>{year}년 {month+1}월</strong><button><ChevronRight size={16}/></button></div>
      <div className="weekdays">{['일','월','화','수','목','금','토'].map(x=><span key={x}>{x}</span>)}</div>
      <div className="days">{cells.map((d,i)=><button key={i} className={`${d===now.getDate()?'today':''} ${marked.has(d)?'marked':''}`}>{d}</button>)}</div>
    </div>
    <div className="schedule-list">{items.slice(0,4).map((item,index)=>{
      const d=new Date(item.startsAt)
      const isEvent=item.type==='EVENT'
      const content=<><i className={`schedule-dot schedule-dot--${index%4}`}/><span>{String(d.getMonth()+1).padStart(2,'0')}.{String(d.getDate()).padStart(2,'0')} {item.title}</span></>
      return isEvent && item.linkedEntityId ? <Link to={`/events/${item.linkedEntityId}`} key={item.id}>{content}</Link> : <div key={item.id}>{content}</div>
    })}</div>
  </div>
}
