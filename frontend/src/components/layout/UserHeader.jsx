import { Bell, Bot, Menu, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import './UserHeader.css'

const demoAlerts = [
  ['개강파티 신청 마감 임박', '5분 전'],
  ['MT 장소 투표 결과 발표', '1시간 전'],
  ['간식행사 당첨자 발표', '3시간 전']
]

export default function UserHeader({ loggedIn = false, userName = '김다모' }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const onDown = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  return (
    <header className="user-header">
      <div className="page-container user-header__inner">
        <Link to="/" className="brand">
          <img src="/logo.png" alt="다모임 로고" />
          <div>
            <strong>다모임</strong>
            <span>서울과학기술대학교<br/>함께하는 학생회 플랫폼</span>
          </div>
        </Link>

        <nav className="desktop-nav" aria-label="주 메뉴">
          {loggedIn ? (
            <><span className="welcome">{userName}님</span><Link to="/mypage">마이페이지</Link></>
          ) : (
            <><Link to="/login">로그인</Link><Link to="/signup">회원가입</Link></>
          )}
          <Link className="icon-link" to="/mypage" aria-label="마이페이지"><UserRound size={24}/></Link>
          <Link className="chat-link" to="/chatbot"><Bot size={20}/> AI 챗봇</Link>
          <div className="notification" ref={wrapRef}>
            <button className="icon-btn" aria-label="알림" onClick={() => setOpen(v => !v)}>
              <Bell size={23}/><span className="notification__dot">3</span>
            </button>
            {open && (
              <div className="notification-dropdown">
                <div className="notification-dropdown__title">알림 <span>3</span></div>
                {demoAlerts.map(([title, time]) => (
                  <button className="notification-row" key={title}>
                    <i/><span>{title}</span><time>{time}</time>
                  </button>
                ))}
                <Link className="notification-all" to="/mypage">전체 알림 보기 →</Link>
              </div>
            )}
          </div>
          <button className="icon-btn" aria-label="전체 메뉴"><Menu size={26}/></button>
        </nav>

        <nav className="mobile-nav">
          <div className="notification" ref={wrapRef}>
            <button className="icon-btn" aria-label="알림" onClick={() => setOpen(v => !v)}><Bell size={22}/><span className="notification__dot">3</span></button>
            {open && (
              <div className="notification-dropdown notification-dropdown--mobile">
                <div className="notification-dropdown__title">알림 <span>3</span></div>
                {demoAlerts.map(([title, time]) => <button className="notification-row" key={title}><i/><span>{title}</span><time>{time}</time></button>)}
              </div>
            )}
          </div>
          <button className="icon-btn"><Menu size={25}/></button>
        </nav>
      </div>
    </header>
  )
}
