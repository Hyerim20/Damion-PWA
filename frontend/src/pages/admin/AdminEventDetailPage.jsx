import { Link, useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

const download=(name,rows)=>{const csv='\ufeff'+rows.map(r=>r.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();URL.revokeObjectURL(a.href)}

export default function AdminEventDetailPage(){
  const{id}=useParams()
  const{adminEvents,adminParticipations}=useAppState()
  const e=adminEvents.find(x=>x.id===Number(id))??adminEvents[0]
  const eventApps=adminParticipations.filter(a=>a.eventId===e.id&&(a.status==='APPLIED'||a.status==='PAID'))
  return <AdminShell title="이벤트 상세">
    <div className="admin-page-actions"><Link className="admin-secondary" to="/admin/events">목록</Link><Link className="admin-primary" to={`/admin/events/${e.id}/edit`}>수정</Link></div>
    <div className="admin-grid-4"><div className="admin-section-card admin-kpi"><span>신청자</span><strong>{e.appliedCount??0}명</strong></div><div className="admin-section-card admin-kpi"><span>정원</span><strong>{e.capacity??'∞'}</strong></div><div className="admin-section-card admin-kpi"><span>납부자 금액</span><strong>{Number(e.paidPrice||0).toLocaleString()}원</strong></div><div className="admin-section-card admin-kpi"><span>상태</span><strong style={{fontSize:16}}><StatusBadge tone={e.status==='CLOSED'?'gray':'green'}>{e.status}</StatusBadge></strong></div></div>
    <section className="admin-section-card" style={{marginTop:10}}><div className="admin-section-card__head"><h2>{e.title} 신청자 명단</h2><button className="admin-secondary" onClick={()=>download(`${e.title}-신청자.csv`,[['이름','학번','신청일','회비상태','인증상태','신청상태','결제액'],...eventApps.map(a=>[a.userName,a.studentId,new Date(a.appliedAt).toLocaleString('ko-KR'),a.feePaid?'납부자':'미납부자',a.identityVerified?'인증완료':'미인증',a.status,a.amount])])}>CSV 다운로드</button></div><div className="admin-section-card__body admin-table-wrap"><table className="admin-table"><thead><tr><th>이름</th><th>학번</th><th>신청일</th><th>납부 상태</th><th>인증 상태</th><th>신청 상태</th><th>결제액</th></tr></thead><tbody>{eventApps.length?eventApps.map(a=><tr key={a.id}><td><strong>{a.userName}</strong></td><td>{a.studentId}</td><td>{new Date(a.appliedAt).toLocaleString('ko-KR')}</td><td><StatusBadge tone={a.feePaid?'green':'red'}>{a.feePaid?'납부자':'미납부자'}</StatusBadge></td><td><StatusBadge tone={a.identityVerified?'blue':'gray'}>{a.identityVerified?'인증완료':'미인증'}</StatusBadge></td><td><StatusBadge tone="blue">{a.status}</StatusBadge></td><td>{Number(a.amount||0).toLocaleString()}원</td></tr>):<tr><td colSpan="7">신청자가 없습니다.</td></tr>}</tbody></table></div></section>
  </AdminShell>
}
