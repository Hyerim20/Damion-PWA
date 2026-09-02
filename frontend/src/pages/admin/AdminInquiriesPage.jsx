import { useMemo, useState } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { inquiries } from '../../data/demoData'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

const statusLabel=s=>s==='WAITING'?'답변 대기':s==='CLOSED'?'완료':'진행 중'
const tone=s=>s==='WAITING'?'orange':s==='CLOSED'?'green':'blue'
export default function AdminInquiriesPage(){
  const {conversations,sendCouncilMessage}=useAppState()
  const human=useMemo(()=>conversations.filter(c=>c.type==='HUMAN').map(c=>({id:c.id,user:'김다모',title:c.title,status:c.status||'IN_PROGRESS',time:c.updatedAt,content:c.preview,conversation:c})),[conversations])
  const legacy=inquiries.map(q=>({...q,conversation:null}))
  const all=[...human,...legacy]
  const [filter,setFilter]=useState('전체')
  const [activeId,setActiveId]=useState(all[0]?.id)
  const [reply,setReply]=useState('')
  const visible=all.filter(x=>filter==='전체'||(filter==='답변 대기'?x.status==='WAITING':filter==='진행 중'?x.status==='IN_PROGRESS':x.status==='CLOSED'||x.status==='DONE'))
  const active=all.find(x=>x.id===activeId)||visible[0]||all[0]
  const submit=(close=false)=>{if(!active?.conversation||!reply.trim())return;sendCouncilMessage(active.conversation.id,reply,{close});setReply('')}
  return <AdminShell title="상담 / 문의"><div className="admin-filter-row">{['전체','답변 대기','진행 중','완료'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div><div className="admin-inquiry-layout"><section className="admin-section-card"><div className="admin-section-card__body">{visible.map(q=><button className={`admin-inquiry-row ${active?.id===q.id?'active':''}`} key={q.id} onClick={()=>setActiveId(q.id)}><div><StatusBadge tone={tone(q.status)}>{statusLabel(q.status)}</StatusBadge><strong>{String(q.id).startsWith('human-')?'실시간 상담 ':`#${q.id} `}{q.title}</strong><span>{q.user} · {q.time}</span></div><p>{q.content}</p></button>)}</div></section><aside className="admin-section-card"><div className="admin-section-card__head"><h2>문의 상세</h2></div><div className="admin-section-card__body">{active?.conversation?<><div className="admin-chat-thread">{active.conversation.messages.map(m=><div className={`admin-chat-message admin-chat-message--${m.role}`} key={m.id}><b>{m.role==='user'?'학생':m.role==='council'?'학생회':'시스템'}</b><p>{m.text}</p><span>{m.createdAt}</span></div>)}</div><div className="admin-form-field"><label>답변</label><textarea value={reply} onChange={e=>setReply(e.target.value)} placeholder="답변 내용을 입력하세요."/></div><div style={{display:'flex',justifyContent:'flex-end',gap:6,marginTop:10}}><button className="admin-secondary" onClick={()=>submit(false)}>답변 보내기</button><button className="admin-primary" onClick={()=>submit(true)}>답변 후 완료</button></div></>:<><strong>{active?.title}</strong><p className="admin-inquiry-content">{active?.content}</p><div className="admin-form-field"><label>답변</label><textarea placeholder="기존 데모 문의입니다. 실시간 상담은 AI 챗봇 → 학생회 연결에서 생성됩니다." disabled/></div></>}</div></aside></div></AdminShell>
}
