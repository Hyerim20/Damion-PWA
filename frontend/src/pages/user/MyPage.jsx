import {
  Bell,
  Bot,
  ChevronRight,
  Heart,
  LogOut,
  Settings,
  UserRound,
  XCircle,
  ClipboardCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './MyPages.css'
const menu = [
  [ClipboardCheck, '결제 진행 내역', '/mypage/payments'],
  [ClipboardCheck, '신청 내역', '/mypage/applications'],
  [XCircle, '취소·환불 내역', '/mypage/cancellations'],
  [Heart, '관심 목록', '/mypage/favorites'],
  [Bot, '상담 내역', '/mypage/chat-history'],
  [UserRound, '개인정보 수정', '/mypage/profile'],
  [Bell, '알림 설정', '/mypage/notifications/settings'],
  [Settings, '설정', '/mypage/settings'],
]
export default function MyPage() {
  const { session, applications, cancellations, favoriteIds, logout } = useAppState()
  const user = session.user
  return (
    <UserPageShell>
      <PageTitle title="마이페이지" />
      <div className="mypage-layout">
        <section className="content-card my-profile-card">
          <div className="my-profile-card__avatar">
            <UserRound size={34} />
          </div>
          <div>
            <h2>{user.name}</h2>
            <p>
              {user.major} · {user.grade}
            </p>
            <div className="profile-badges">
              <StatusBadge tone={user.feePaid ? 'green' : 'red'}>
                {user.feePaid ? '납부자' : '미납부자'}
              </StatusBadge>
              <StatusBadge tone={user.identityVerified ? 'blue' : 'gray'}>
                {user.identityVerified ? '인증완료' : '미인증'}
              </StatusBadge>
            </div>
          </div>
        </section>
        <section className="content-card my-summary-card">
          <div>
            <span>신청내역</span>
            <strong>{applications.length}건</strong>
          </div>
          <div>
            <span>취소내역</span>
            <strong>{cancellations.length}건</strong>
          </div>
          <div>
            <span>관심목록</span>
            <strong>{favoriteIds.length}건</strong>
          </div>
        </section>
        <section className="content-card my-menu-card">
          {menu.map(([Icon, label, to]) => (
            <Link to={to} key={to}>
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={17} />
            </Link>
          ))}
          <button className="my-logout" onClick={logout}>
            <LogOut size={18} />
            <span>로그아웃</span>
          </button>
        </section>
      </div>
    </UserPageShell>
  )
}
