import { ChevronRight, Megaphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import './NoticeList.css'

const dateLabel = value => new Intl.DateTimeFormat('ko-KR',{month:'2-digit',day:'2-digit'}).format(new Date(value)).replace(/\. /g,'.').replace('.','').trim()

export default function NoticeList({ notices }){
  return <div className="notice-list">{notices.slice(0,4).map((n,i)=><Link to="/notices" className="notice-row" key={n.id}><span className="notice-thumb"><Megaphone size={18}/></span><div><strong>{n.title}</strong><p>{i===0?'학생회에서 새로운 소식을 알려드립니다.':'자세한 내용을 확인해주세요.'}</p></div><time>{dateLabel(n.publishedAt)}</time><ChevronRight size={15}/></Link>)}</div>
}
