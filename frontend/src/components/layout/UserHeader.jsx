import {
  Bell,
  Bot,
  Menu,
  UserRound,
  CalendarDays,
  Megaphone,
  ReceiptText,
  ClipboardList,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useAppState } from '../../state/AppStateContext'
import './UserHeader.css'

const menus = [
  ['/events', ClipboardList, '이벤트'],
  ['/calendar', CalendarDays, '캘린더'],
  ['/notices', Megaphone, '공지사항'],
  ['/spending', ReceiptText, '사용 내역'],
  ['/chatbot', Bot, 'AI 챗봇'],
]

export default function UserHeader({ loggedIn, userName }) {
  const { session, notifications, markNotificationRead } = useAppState()
  const isLoggedIn = loggedIn ?? session.loggedIn
  const displayName = userName ?? session.user?.name ?? '김다모'
  const [panel, setPanel] = useState(null)
  const wrapRef = useRef(null)
  const navigate = useNavigate()
  const unread = notifications.filter((n) => !n.read)
  const knownUnreadRef = useRef(null)
  const unreadKey = unread.map((n) => String(n.id)).join('|')

  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setPanel(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  useEffect(() => {
    const ids = new Set(unread.map((n) => String(n.id)))
    if (knownUnreadRef.current === null) {
      knownUnreadRef.current = ids
      return
    }
    const hasNew = unread.some(
      (n) => n.type !== 'PROMOTION' && !knownUnreadRef.current.has(String(n.id)),
    )
    knownUnreadRef.current = ids
    if (hasNew && isLoggedIn) setPanel('notifications')
  }, [unreadKey, isLoggedIn])

  useEffect(() => {
    if (panel !== 'notifications') return
    const timer = setTimeout(
      () => setPanel((current) => (current === 'notifications' ? null : current)),
      5500,
    )
    return () => clearTimeout(timer)
  }, [panel, unreadKey])

  const openAlert = (alert) => {
    markNotificationRead(alert.id)
    setPanel(null)
    navigate(alert.to || '/notifications')
  }

  return (
    <header className="user-header" ref={wrapRef}>
      <div className="page-container user-header__inner">
        <Link to="/" className="brand">
          <img src="/assets/home/logo.png" alt="다모임 로고" />
          <strong>다모임</strong>
          <span>
            서울과학기술대학교
            <br />
            함께하는 학생회 플랫폼
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="주 메뉴">
          {isLoggedIn ? (
            <>
              <span className="welcome">{displayName}님</span>
              <Link to="/mypage">마이페이지</Link>
            </>
          ) : (
            <>
              <Link to="/login">로그인</Link>
              <Link to="/signup">회원가입</Link>
            </>
          )}
          <Link
            className="icon-link"
            to={isLoggedIn ? '/mypage' : '/login'}
            aria-label="마이페이지"
          >
            <UserRound size={24} />
          </Link>
          <Link className="chat-link" to="/chatbot">
            <Bot size={18} /> AI 챗봇
          </Link>
          <div className="header-popover-wrap">
            <button
              className="icon-btn"
              aria-label="알림"
              onClick={() => setPanel((v) => (v === 'notifications' ? null : 'notifications'))}
            >
              <Bell size={22} />
              {unread.length > 0 && <span className="notification__dot">{unread.length}</span>}
            </button>
            {panel === 'notifications' && (
              <NotificationDropdown
                alerts={unread.slice(0, 5)}
                unreadCount={unread.length}
                onOpen={openAlert}
              />
            )}
          </div>
          <div className="header-popover-wrap">
            <button
              className="icon-btn"
              aria-label="전체 메뉴"
              onClick={() => setPanel((v) => (v === 'menu' ? null : 'menu'))}
            >
              <Menu size={25} />
            </button>
            {panel === 'menu' && <MenuDropdown onClose={() => setPanel(null)} />}
          </div>
        </nav>

        <nav className="mobile-nav">
          <div className="header-popover-wrap">
            <button
              className="icon-btn"
              aria-label="알림"
              onClick={() => setPanel((v) => (v === 'notifications' ? null : 'notifications'))}
            >
              <Bell size={21} />
              {unread.length > 0 && <span className="notification__dot">{unread.length}</span>}
            </button>
            {panel === 'notifications' && (
              <NotificationDropdown
                alerts={unread.slice(0, 5)}
                unreadCount={unread.length}
                onOpen={openAlert}
                mobile
              />
            )}
          </div>
          <div className="header-popover-wrap">
            <button
              className="icon-btn"
              aria-label="전체 메뉴"
              onClick={() => setPanel((v) => (v === 'menu' ? null : 'menu'))}
            >
              <Menu size={24} />
            </button>
            {panel === 'menu' && <MenuDropdown onClose={() => setPanel(null)} mobile />}
          </div>
        </nav>
      </div>
    </header>
  )
}

function NotificationDropdown({ alerts, unreadCount, onOpen, mobile = false }) {
  return (
    <div
      className={`notification-dropdown ${mobile ? 'notification-dropdown--mobile' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="notification-dropdown__title">
        <strong>알림</strong>
        <span>{unreadCount}</span>
      </div>
      {alerts.length === 0 && (
        <div
          className="notification-row"
          style={{ display: 'block', padding: '18px', color: '#7d8998' }}
        >
          새 알림이 없습니다.
        </div>
      )}
      {alerts.map((alert) => (
        <button
          className={`notification-row ${!alert.read ? 'notification-row--unread' : ''}`}
          key={alert.id}
          onClick={() => onOpen(alert)}
        >
          <i />
          <span>
            <strong>{alert.title}</strong>
            {alert.body && <small>{alert.body}</small>}
          </span>
          <time>{alert.time}</time>
        </button>
      ))}
      <Link className="notification-all" to="/notifications">
        전체 알림 보기 <b>→</b>
      </Link>
    </div>
  )
}

function MenuDropdown({ onClose, mobile = false }) {
  return (
    <div className={`menu-dropdown ${mobile ? 'menu-dropdown--mobile' : ''}`}>
      {menus.map(([to, Icon, label]) => (
        <Link to={to} key={to} onClick={onClose}>
          <Icon size={17} />
          <span>{label}</span>
        </Link>
      ))}
    </div>
  )
}
