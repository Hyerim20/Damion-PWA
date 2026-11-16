import { useState } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

export default function AdminRefundsPage() {
  const { adminCancellations, allowParticipationReapply } = useAppState()
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState('')
  const total = adminCancellations.reduce((a, b) => a + Number(b.refundAmount || 0), 0)
  const allow = async (row) => {
    setBusyId(row.id)
    setMessage('')
    try {
      await allowParticipationReapply(row.id)
      setMessage(`${row.userName}님의 재신청을 허용했습니다.`)
    } catch (e) {
      setMessage(e.message)
    } finally {
      setBusyId(null)
    }
  }
  return (
    <AdminShell title="취소 / 환불 관리">
      <div className="admin-refund-summary">
        <div className="admin-section-card admin-kpi">
          <span>취소 건수</span>
          <strong>{adminCancellations.length}건</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>환불 예정/처리액</span>
          <strong>{total.toLocaleString()}원</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>재신청 허용</span>
          <strong className="success-highlight">
            {adminCancellations.filter((x) => x.reapplyAllowed).length}건
          </strong>
        </div>
      </div>
      {message && (
        <p className="admin-action-message" role="status">
          {message}
        </p>
      )}
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <div>
            <h2>취소 / 환불 내역</h2>
            <p className="admin-section-help">
              사용자가 다시 참여하길 원하면 재신청을 허용해 주세요.
            </p>
          </div>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>사용자</th>
                <th>학번</th>
                <th>이벤트</th>
                <th>취소일</th>
                <th>환불액</th>
                <th>상태</th>
                <th>재신청</th>
              </tr>
            </thead>
            <tbody>
              {adminCancellations.length ? (
                adminCancellations.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <strong>{x.userName}</strong>
                    </td>
                    <td>{x.studentId}</td>
                    <td>{x.eventTitle}</td>
                    <td>{x.cancelledAt ? new Date(x.cancelledAt).toLocaleString('ko-KR') : '-'}</td>
                    <td>{Number(x.refundAmount || 0).toLocaleString()}원</td>
                    <td>
                      <StatusBadge tone="green">
                        {x.status === 'REFUNDED' ? '환불 완료' : '취소 처리'}
                      </StatusBadge>
                    </td>
                    <td>
                      {x.reapplyAllowed ? (
                        <StatusBadge tone="blue">허용 완료</StatusBadge>
                      ) : (
                        <div className="admin-table-actions">
                          <button disabled={busyId === x.id} onClick={() => allow(x)}>
                            {busyId === x.id ? '처리 중…' : '재신청 허용'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">취소/환불 내역이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
