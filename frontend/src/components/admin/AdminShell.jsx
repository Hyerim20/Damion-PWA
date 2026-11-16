import { useEffect, useRef, useState } from 'react'
import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  FileText,
  Menu,
  Plus,
  ReceiptText,
  Settings,
  UsersRound,
  XCircle,
  MessageCircleQuestion,
  LayoutDashboard,
  ScrollText,
  CheckCheck,
  LogOut,
  X,
} from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'
import AdminAttentionPopup from './AdminAttentionPopup'
import './AdminShell.css'

const nav = [
  ['/admin/operations', BarChart3, '서비스 운영 현황'],
  ['/admin', LayoutDashboard, '대시보드'],
  ['/admin/events', ClipboardList, '이벤트 관리'],
  ['/admin/calendar', CalendarDays, '일정 캘린더'],
  ['/admin/members', UsersRound, '회원/회비 관리'],
  ['/admin/notices', FileText, '공지사항'],
  ['/admin/surveys', BarChart3, '설문 관리'],
  ['/admin/inquiries', MessageCircleQuestion, '상담/문의'],
  ['/admin/refunds', XCircle, '취소/환불'],
  ['/admin/spending', ReceiptText, '사용 내역'],
  ['/admin/activity', ScrollText, '운영 로그'],
  ['/admin/settings', Settings, '설정'],
]

function SidebarContents({ onNavigate }) {
  return (
    <>
      <Link className="admin-brand" to="/admin" onClick={onNavigate}>
        <img src="/assets/home/logo.png" alt="다모임" />
        <div>
          <strong>다모임 관리자</strong>
          <span>학생회 통합 관리 시스템</span>
        </div>
      </Link>
      <nav>
        {nav.map(([to, Icon, label]) => (
          <NavLink
            end={to === '/admin'}
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="admin-quick">
        <span>빠른 작업</span>
        <Link to="/admin/notices/new" onClick={onNavigate}>
          공지 등록
        </Link>
        <Link to="/admin/events/new" onClick={onNavigate}>
          이벤트 등록
        </Link>
        <Link to="/admin/surveys/new" onClick={onNavigate}>
          설문 생성
        </Link>
      </div>
    </>
  )
}

export default function AdminShell({ children, title }) {
  const [quick, setQuick] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const {
    session,
    adminNotifications,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    adminProfile,
    logout,
  } = useAppState()
  const navg = useNavigate()
  const location = useLocation()
  const ref = useRef(null)
  const knownUnreadRef = useRef(null)
  const unread = adminNotifications.filter((n) => !n.read)
  const unreadKey = unread.map((n) => String(n.id)).join('|')
  const publicDatabaseAdmin = window.location.port === '8092'

  useEffect(() => {
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAlertsOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  useEffect(() => {
    const ids = new Set(unread.map((n) => String(n.id)))
    if (knownUnreadRef.current === null) {
      knownUnreadRef.current = ids
      return
    }
    const hasNew = unread.some(
      (n) => n.type !== 'INQUIRY' && !knownUnreadRef.current.has(String(n.id)),
    )
    knownUnreadRef.current = ids
    if (hasNew) setAlertsOpen(true)
  }, [unreadKey])

  useEffect(() => {
    if (!alertsOpen) return
    const timer = setTimeout(() => setAlertsOpen(false), 5500)
    return () => clearTimeout(timer)
  }, [alertsOpen, unreadKey])

  useEffect(() => {
    setMenuOpen(false)
    setQuick(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  const openAlert = (a) => {
    markAdminNotificationRead(a.id)
    setAlertsOpen(false)
    navg(a.to || '/admin/notifications')
  }
  const toggleMenu = () => {
    setAlertsOpen(false)
    setMenuOpen((v) => !v)
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <SidebarContents />
      </aside>

      {menuOpen && (
        <div className="admin-drawer-backdrop" onMouseDown={() => setMenuOpen(false)}>
          <aside
            className="admin-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="관리자 메뉴"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="admin-drawer-head">
              <span>관리자 메뉴</span>
              <button onClick={() => setMenuOpen(false)} aria-label="메뉴 닫기">
                <X size={21} />
              </button>
            </div>
            <SidebarContents onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <button
              className="admin-menu-btn"
              onClick={toggleMenu}
              aria-label={menuOpen ? '관리자 메뉴 닫기' : '관리자 메뉴 열기'}
              aria-expanded={menuOpen}
            >
              <Menu size={21} />
            </button>
            <h1>{title ?? '다모임 관리자'}</h1>
            {publicDatabaseAdmin && <span className="admin-env-badge">공개 사이트 DB</span>}
          </div>
          <div ref={ref} className="admin-topbar-actions">
            <div className="admin-alert-wrap">
              <button
                className="admin-icon-btn"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="관리자 알림"
              >
                <Bell size={20} />
                {unread.length > 0 && <i />}
              </button>
              {alertsOpen && (
                <div className="admin-alert-dropdown" role="status" aria-live="polite">
                  <div className="admin-alert-title">
                    <strong>관리자 알림</strong>
                    <span>{unread.length}개 미확인</span>
                  </div>
                  {unread.slice(0, 5).map((a) => (
                    <button key={a.id} onClick={() => openAlert(a)}>
                      <i />
                      <div>
                        <strong>{a.title}</strong>
                        <span>{a.body}</span>
                        <small>{a.time}</small>
                      </div>
                    </button>
                  ))}
                  {unread.length === 0 && <p>새 알림이 없습니다.</p>}
                  <div className="admin-alert-footer">
                    <button onClick={markAllAdminNotificationsRead}>
                      <CheckCheck size={13} /> 모두 읽음
                    </button>
                    <Link to="/admin/notifications" onClick={() => setAlertsOpen(false)}>
                      전체 알림 →
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <span className="admin-user">
              <b>{adminProfile?.name || '관리자'}</b>
              <small>최고관리자</small>
            </span>
            <button
              className="admin-icon-btn"
              aria-label="로그아웃"
              onClick={async () => {
                sessionStorage.removeItem(`damoim.admin-attention.seen.${session.user?.id}`)
                await logout()
                navg('/admin/login')
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>

      <AdminAttentionPopup />

      <nav className="admin-mobile-nav">
        <NavLink to="/admin">
          <LayoutDashboard />
          <span>대시보드</span>
        </NavLink>
        <NavLink to="/admin/events">
          <ClipboardList />
          <span>이벤트</span>
        </NavLink>
        <button className="admin-mobile-plus" onClick={() => setQuick(true)} aria-label="빠른 등록">
          <Plus />
        </button>
        <NavLink to="/admin/calendar">
          <CalendarDays />
          <span>캘린더</span>
        </NavLink>
        <button className={`admin-mobile-more ${menuOpen ? 'active' : ''}`} onClick={toggleMenu}>
          <Menu />
          <span>더보기</span>
        </button>
      </nav>

      {quick && (
        <div className="bottom-sheet-backdrop" onClick={() => setQuick(false)}>
          <div className="admin-bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <i />
            <h3>빠른 등록</h3>
            <Link to="/admin/events/new" onClick={() => setQuick(false)}>
              <ClipboardList />
              이벤트 등록
            </Link>
            <Link to="/admin/notices/new" onClick={() => setQuick(false)}>
              <FileText />
              공지 등록
            </Link>
            <Link to="/admin/surveys/new" onClick={() => setQuick(false)}>
              <BarChart3 />
              설문 생성
            </Link>
            <button onClick={() => setQuick(false)}>닫기</button>
          </div>
        </div>
      )}
    </div>
  )
}
