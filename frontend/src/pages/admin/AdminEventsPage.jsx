import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import { eventStatusLabel, eventStatusTone } from '../../utils/eventStatus'
import './AdminPages.css'

export default function AdminEventsPage() {
  const { adminEvents, adminParticipations, deleteEvent, hydrateAdmin } = useAppState()
  const [q, setQ] = useState(''),
    [status, setStatus] = useState('ALL')
  const visible = useMemo(
    () =>
      adminEvents.filter(
        (e) =>
          (status === 'ALL' || e.status === status) &&
          (!q || `${e.title} ${e.location}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [adminEvents, q, status],
  )
  const counts = (id) => {
    const rows = adminParticipations.filter((a) => a.eventId === id)
    const confirmed = rows.filter((a) => ['APPLIED', 'PAYMENT_REQUIRED', 'PAID'].includes(a.status))
    const paid = rows.filter((a) => a.status === 'PAID')
    return {
      confirmed: confirmed.length,
      waiting: rows.filter((a) => a.status === 'WAITING').length,
      payment: rows.filter((a) => a.status === 'PAYMENT_REQUIRED').length,
      paid: paid.length,
      revenue: paid.reduce((sum, a) => sum + Number(a.amount || 0), 0),
    }
  }
  return (
    <AdminShell title="이벤트 관리">
      <div className="admin-page-actions">
        <button className="admin-secondary" onClick={() => hydrateAdmin()}>
          최신 상태 불러오기
        </button>
        <Link className="admin-primary" to="/admin/events/new">
          + 이벤트 등록
        </Link>
      </div>
      <div className="admin-filter-row">
        {['ALL', 'SCHEDULED', 'OPEN', 'ALWAYS', 'CLOSED'].map((value) => (
          <button
            key={value}
            className={status === value ? 'active' : ''}
            onClick={() => setStatus(value)}
          >
            {
              {
                ALL: '전체',
                SCHEDULED: '신청 예정',
                OPEN: '신청 가능',
                ALWAYS: '상시',
                CLOSED: '마감',
              }[value]
            }
          </button>
        ))}
        <input
          className="admin-inline-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="이벤트명·장소 검색"
        />
      </div>
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <div>
            <h2>전체 이벤트</h2>
            <p>자리 배정, 이벤트 대기, 결제 대기와 완료를 한 번에 확인합니다.</p>
          </div>
          <Link to="/admin/calendar">캘린더 보기 →</Link>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>이벤트</th>
                <th>상태</th>
                <th>신청기간</th>
                <th>자리 배정</th>
                <th>대기/결제 현황</th>
                <th>정원</th>
                <th>금액</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((e) => {
                const c = counts(e.id)
                return (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.title}</strong>
                      <br />
                      <span>{e.location}</span>
                    </td>
                    <td>
                      <StatusBadge tone={eventStatusTone(e.status)}>
                        {eventStatusLabel(e.status)}
                      </StatusBadge>
                    </td>
                    <td>
                      {e.applyStartAt ? new Date(e.applyStartAt).toLocaleDateString('ko-KR') : '-'}{' '}
                      ~ {e.applyEndAt ? new Date(e.applyEndAt).toLocaleDateString('ko-KR') : '-'}
                    </td>
                    <td>{c.confirmed}명</td>
                    <td>
                      <span className={c.waiting ? 'admin-count-alert' : ''}>대기 {c.waiting}</span>
                      <br />
                      <span>결제 대기 {c.payment}</span>
                      <br />
                      <strong className="success-highlight">결제 완료 {c.paid}</strong>
                      {c.revenue > 0 && (
                        <>
                          <br />
                          <small>{c.revenue.toLocaleString()}원</small>
                        </>
                      )}
                    </td>
                    <td>{e.capacity ?? '무제한'}</td>
                    <td>
                      {Number(e.paidPrice || 0) === 0 && Number(e.unpaidPrice || 0) === 0
                        ? '무료'
                        : `${Number(e.paidPrice || 0).toLocaleString()}원~`}
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <Link to={`/admin/events/${e.id}`}>상세</Link>
                        <Link to={`/admin/events/${e.id}/edit`}>수정</Link>
                        <button
                          onClick={async () => {
                            if (!confirm(`${e.title} 이벤트를 삭제할까요?`)) return
                            try {
                              await deleteEvent(e.id)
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
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
