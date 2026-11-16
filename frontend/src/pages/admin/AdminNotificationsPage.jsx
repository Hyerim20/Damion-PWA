import { useNavigate } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
export default function AdminNotificationsPage() {
  const { adminNotifications, markAdminNotificationRead, markAllAdminNotificationsRead } =
    useAppState()
  const nav = useNavigate()
  return (
    <AdminShell title="관리자 알림">
      <div className="admin-page-actions">
        <button className="admin-secondary" onClick={markAllAdminNotificationsRead}>
          모두 읽음
        </button>
      </div>
      <section className="admin-section-card">
        <div className="admin-section-card__body" style={{ paddingTop: 8 }}>
          {adminNotifications.map((n) => (
            <button
              key={n.id}
              className={`admin-notification-page-row ${n.read ? '' : 'unread'}`}
              onClick={() => {
                markAdminNotificationRead(n.id)
                nav(n.to || '/admin')
              }}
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
    </AdminShell>
  )
}
