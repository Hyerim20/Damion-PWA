import { Link, useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import { eventStatusLabel, eventStatusTone } from '../../utils/eventStatus'
import './AdminPages.css'

const download = (name, rows) => {
  const csv =
    '\ufeff' +
    rows.map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
const statusInfo = (status) =>
  ({
    APPLIED: ['blue', '신청 확정'],
    PAYMENT_REQUIRED: ['orange', '결제 대기'],
    PAID: ['green', '결제 완료'],
    WAITING: ['orange', '대기 중'],
  })[status] ?? ['gray', status]

export default function AdminEventDetailPage() {
  const { id } = useParams()
  const { adminEvents, adminParticipations } = useAppState()
  const e = adminEvents.find((x) => x.id === Number(id)) ?? adminEvents[0]
  if (!e)
    return (
      <AdminShell title="이벤트 상세">
        <p>이벤트 정보를 불러오는 중입니다.</p>
      </AdminShell>
    )
  const current = adminParticipations.filter(
    (a) =>
      a.eventId === e.id && ['APPLIED', 'PAYMENT_REQUIRED', 'PAID', 'WAITING'].includes(a.status),
  )
  const confirmed = current.filter((a) => a.status !== 'WAITING')
  const waiters = current
    .filter((a) => a.status === 'WAITING')
    .sort((a, b) => (a.waitingPosition ?? 9999) - (b.waitingPosition ?? 9999))
  const paymentRequired = current.filter((a) => a.status === 'PAYMENT_REQUIRED')
  const paid = current.filter((a) => a.status === 'PAID'),
    paidRevenue = paid.reduce((sum, a) => sum + Number(a.amount || 0), 0)
  const csvRows = [
    ['구분', '순번', '이름', '학번', '신청일', '회비상태', '인증상태', '신청상태', '결제액'],
    ...current.map((a) => [
      a.status === 'WAITING' ? '대기' : '자리 배정',
      a.waitingPosition ?? '',
      a.userName,
      a.studentId,
      new Date(a.appliedAt).toLocaleString('ko-KR'),
      a.feePaid ? '납부자' : '미납부자',
      a.identityVerified ? '인증완료' : '미인증',
      statusInfo(a.status)[1],
      a.amount,
    ]),
  ]

  return (
    <AdminShell title="이벤트 상세">
      <div className="admin-page-actions">
        <Link className="admin-secondary" to="/admin/events">
          목록
        </Link>
        <button
          className="admin-secondary"
          onClick={() => download(`${e.title}-전체명단.csv`, csvRows)}
        >
          전체 명단 CSV
        </button>
        <Link className="admin-primary" to={`/admin/events/${e.id}/edit`}>
          이벤트 수정
        </Link>
      </div>
      <div className="admin-event-kpis">
        <div className="admin-section-card admin-kpi">
          <span>자리 배정</span>
          <strong>{confirmed.length}명</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>대기 인원</span>
          <strong className={waiters.length ? 'warning-highlight' : ''}>{waiters.length}명</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>결제 대기</span>
          <strong>{paymentRequired.length}명</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>결제 완료</span>
          <strong className="success-highlight">{paid.length}명</strong>
          <small>{paidRevenue.toLocaleString()}원</small>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>정원</span>
          <strong>{e.capacity ?? '∞'}</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>이벤트 상태</span>
          <strong style={{ fontSize: 18 }}>
            <StatusBadge tone={eventStatusTone(e.status)}>{eventStatusLabel(e.status)}</StatusBadge>
          </strong>
        </div>
      </div>

      <section className="admin-section-card" style={{ marginTop: 12 }}>
        <div className="admin-section-card__head">
          <div>
            <h2>{e.title} 자리 배정 명단</h2>
            <p>결제 대기자는 10분 안에 결제하지 않으면 자동 취소되고 다음 대기자가 승급됩니다.</p>
          </div>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>이름</th>
                <th>학번</th>
                <th>신청일</th>
                <th>회비</th>
                <th>상태</th>
                <th>결제 기한</th>
                <th>결제액</th>
              </tr>
            </thead>
            <tbody>
              {confirmed.length ? (
                confirmed.map((a) => {
                  const [tone, label] = statusInfo(a.status)
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.userName}</strong>
                      </td>
                      <td>{a.studentId}</td>
                      <td>{new Date(a.appliedAt).toLocaleString('ko-KR')}</td>
                      <td>
                        <StatusBadge tone={a.feePaid ? 'green' : 'gray'}>
                          {a.feePaid ? '납부' : '미납'}
                        </StatusBadge>
                      </td>
                      <td>
                        <StatusBadge tone={tone}>{label}</StatusBadge>
                      </td>
                      <td>
                        {a.paymentDeadline
                          ? new Date(a.paymentDeadline).toLocaleString('ko-KR')
                          : '-'}
                      </td>
                      <td>{Number(a.amount || 0).toLocaleString()}원</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="7">자리 배정자가 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section-card admin-waitlist-card">
        <div className="admin-section-card__head">
          <div>
            <h2>자동 승급 대기열</h2>
            <p>취소 자리가 한 자리 생길 때마다 신청 시간이 빠른 대기자 한 명만 승급됩니다.</p>
          </div>
          <StatusBadge tone={waiters.length ? 'orange' : 'gray'}>
            {waiters.length}명 대기
          </StatusBadge>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>대기 순번</th>
                <th>이름</th>
                <th>학번</th>
                <th>대기 신청일</th>
                <th>회비</th>
                <th>승급 후 처리</th>
              </tr>
            </thead>
            <tbody>
              {waiters.length ? (
                waiters.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong className="waitlist-number">{a.waitingPosition}번</strong>
                    </td>
                    <td>
                      <strong>{a.userName}</strong>
                    </td>
                    <td>{a.studentId}</td>
                    <td>{new Date(a.appliedAt).toLocaleString('ko-KR')}</td>
                    <td>{a.feePaid ? '납부' : '미납'}</td>
                    <td>{Number(a.amount || 0) > 0 ? '10분 결제 기회' : '즉시 신청 확정'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">현재 대기자가 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
