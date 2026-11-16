import { Link } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
export default function AdminNoticesPage() {
  const { notices, deleteNotice } = useAppState()
  return (
    <AdminShell title="공지사항 관리">
      <div className="admin-page-actions">
        <Link className="admin-primary" to="/admin/notices/new">
          + 공지 등록
        </Link>
      </div>
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <h2>전체 공지</h2>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>유형</th>
                <th>제목</th>
                <th>게시일</th>
                <th>고정</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {notices.map((n) => (
                <tr key={n.id}>
                  <td>
                    <StatusBadge tone="blue">{n.category || '공지'}</StatusBadge>
                  </td>
                  <td>
                    <strong>{n.title}</strong>
                  </td>
                  <td>{new Date(n.publishedAt).toLocaleString('ko-KR')}</td>
                  <td>{n.pinned ? 'Y' : '-'}</td>
                  <td>
                    <div className="admin-table-actions">
                      <Link to={`/notices/${n.id}`}>보기</Link>
                      <Link to={`/admin/notices/${n.id}/edit`}>수정</Link>
                      <button
                        onClick={async () => {
                          if (!confirm('공지를 삭제할까요?')) return
                          try {
                            await deleteNotice(n.id)
                          } catch (err) {
                            alert(err.message)
                          }
                        }}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
