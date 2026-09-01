import { Bot, CalendarDays, ListChecks, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import './QuickLinks.css'

const items = [
  ['/events', ListChecks, '이벤트 신청', '진행중인 행사 참여와 신청을 한 번에'],
  ['/calendar', CalendarDays, '캘린더', '행사 일정 및 마감일을 쉽게 확인'],
  ['/spending', ReceiptText, '투명한 사용 내역', '행사·회비 사용 내역을 누구나 확인'],
  ['/chatbot', Bot, 'AI 챗봇 상담', '궁금한 점은 챗봇이 24시간 빠르게 답변']
]

export default function QuickLinks(){
  return <div className="quick-links">{items.map(([to, Icon, title, text]) => (
    <Link className="quick-link" to={to} key={title}><span className="quick-link__icon"><Icon size={28}/></span><strong>{title}</strong><p>{text}</p></Link>
  ))}</div>
}
