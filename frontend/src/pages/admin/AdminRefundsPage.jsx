import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

export default function AdminRefundsPage(){
  const{adminCancellations}=useAppState()
  const total=adminCancellations.reduce((a,b)=>a+Number(b.refundAmount||0),0)
  return <AdminShell title="취소 / 환불 관리">
    <div className="admin-refund-summary"><div className="admin-section-card admin-kpi"><span>취소 건수</span><strong>{adminCancellations.length}건</strong></div><div className="admin-section-card admin-kpi"><span>환불 예정/처리액</span><strong>{total.toLocaleString()}원</strong></div><div className="admin-section-card admin-kpi"><span>처리 완료</span><strong className="success-highlight">{adminCancellations.length}건</strong></div></div>
    <section className="admin-section-card"><div className="admin-section-card__head"><h2>취소 / 환불 내역</h2></div><div className="admin-section-card__body admin-table-wrap"><table className="admin-table"><thead><tr><th>사용자</th><th>학번</th><th>이벤트</th><th>취소일</th><th>환불액</th><th>상태</th></tr></thead><tbody>{adminCancellations.length?adminCancellations.map(x=><tr key={x.id}><td><strong>{x.userName}</strong></td><td>{x.studentId}</td><td>{x.eventTitle}</td><td>{x.cancelledAt?new Date(x.cancelledAt).toLocaleString('ko-KR'):'-'}</td><td>{Number(x.refundAmount||0).toLocaleString()}원</td><td><StatusBadge tone="green">{x.status==='REFUNDED'?'환불 완료':'취소 처리'}</StatusBadge></td></tr>):<tr><td colSpan="6">취소/환불 내역이 없습니다.</td></tr>}</tbody></table></div></section>
  </AdminShell>
}
