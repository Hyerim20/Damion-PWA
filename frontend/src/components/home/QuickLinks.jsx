import { Link } from 'react-router-dom'
import './QuickLinks.css'

const items = [
  {
    to: '/events',
    image: '/assets/home/quick-event.png',
    title: '이벤트 신청',
    text: '진행중인 행사 참여와\n신청을 한 번에',
  },
  {
    to: '/calendar',
    image: '/assets/home/quick-calendar.png',
    title: '캘린더',
    text: '행사 일정 및 마감일을\n쉽게 확인',
  },
  {
    to: '/spending',
    image: '/assets/home/quick-spending.png',
    title: '투명한 사용 내역',
    text: '행사·회비 사용 내역을\n누구나 확인',
  },
  {
    to: '/chatbot',
    image: '/assets/home/quick-chatbot.png',
    title: 'AI 챗봇 상담',
    text: '궁금한 점은 챗봇이\n24시간 빠르게 답변',
  },
]

export default function QuickLinks() {
  return (
    <div className="quick-links">
      {items.map((item) => (
        <Link className="quick-link" to={item.to} key={item.title}>
          <span className="quick-link__icon">
            <img src={item.image} alt="" />
          </span>
          <strong>{item.title}</strong>
          <p>
            {item.text.split('\n').map((line, i) => (
              <span key={line}>
                {line}
                {i === 0 && <br />}
              </span>
            ))}
          </p>
        </Link>
      ))}
    </div>
  )
}
