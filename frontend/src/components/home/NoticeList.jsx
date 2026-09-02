import { Link } from 'react-router-dom'
import './NoticeList.css'

const thumbs=['/assets/home/event-party.webp','/assets/home/event-mt.webp','/assets/home/event-snack.webp','/assets/home/quick-spending.png']
const dateLabel=value=>new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value)).replace(/\. /g,'.').replace(/\.$/,'')

export default function NoticeList({notices=[]}){
  return (
    <div className="notice-list">
      {notices.slice(0,4).map((n,i)=><Link to={`/notices/${n.id}`} className="notice-row" key={n.id}>
        <span className={`notice-thumb ${i===3?'notice-thumb--contain':''}`} style={{backgroundImage:`url(${thumbs[i%thumbs.length]})`}}/>
        <div className="notice-row__copy"><strong>{n.title}</strong><p>{i===0?'개강파티 일정 및 신청 안내드립니다.':i===1?'MT 장소와 일정이 확정되었습니다.':i===2?'학생들을 위한 간식행사에 초대합니다.':'학생회 주요 공지를 확인하세요.'}</p></div>
        <time>{dateLabel(n.publishedAt)}</time>
      </Link>)}
    </div>
  )
}
