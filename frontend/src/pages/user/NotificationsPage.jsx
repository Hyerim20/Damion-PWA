import { useNavigate } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './MyPages.css'
export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppState()
  const navigate = useNavigate()
  const open = async (n) => {
    await markNotificationRead(n.id)
    navigate(n.to || '/')
  }
  return (
    <UserPageShell compact>
      <PageTitle
        title="전체 알림"
        backTo="/"
        action={
          <button className="secondary-btn" onClick={markAllNotificationsRead}>
            모두 읽음
          </button>
        }
      />
      <section className="content-card">
        <div className="content-card__body notifications-page-list">
          {notifications.map((n) => (
            <button
              type="button"
              onClick={() => open(n)}
              key={n.id}
              className={!n.read ? 'unread' : ''}
            >
              <i />
              <div>
                <strong>{n.title}</strong>
                <p>{n.body}</p>
              </div>
              <span>{n.time}</span>
            </button>
          ))}
        </div>
      </section>
    </UserPageShell>
  )
}
