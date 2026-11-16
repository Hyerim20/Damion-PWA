import { Link } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
export default function AdminActivityPage() {
  const { auditLog } = useAppState()
  return (
    <AdminShell title="운영 로그">
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <div>
            <h2>관리자 변경 이력</h2>
            <span className="section-subtitle">
              이벤트·공지·설문·CSV·상담 등 주요 운영 변경을 기록합니다.
            </span>
          </div>
        </div>
        <div className="admin-section-card__body">
          {auditLog.map((x) => (
            <Link to={x.to} className="admin-activity-row" key={x.id}>
              <span>{x.time}</span>
              <strong>{x.action}</strong>
              <small>{x.actor}</small>
              <b>보기 →</b>
            </Link>
          ))}
        </div>
      </section>
    </AdminShell>
  )
}
