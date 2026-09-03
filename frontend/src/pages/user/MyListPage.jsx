import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import { useAppState } from '../../state/AppStateContext'
import { chatApi, mapServerConversation } from '../../api/chatApi'
import './UserPages.css'
import './MyPages.css'
export default function MyListPage({type='applications'}){
  const {events,applications,cancellations,favoriteIds,conversations}=useAppState();const[serverChats,setServerChats]=useState(null)
  useEffect(()=>{if(type!=='chat')return;chatApi.mine().then(rows=>setServerChats(rows.map(mapServerConversation))).catch(()=>setServerChats([]))},[type])
  const favorites=events.filter(e=>favoriteIds.includes(e.id))
  const chatHistory=useMemo(()=>[...conversations.filter(c=>c.type==='BOT'),...(serverChats??conversations.filter(c=>c.type==='HUMAN'))].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))),[conversations,serverChats])
  const conf={applications:['신청 내역',applications],cancellations:['취소·환불 내역',cancellations],favorites:['관심 목록',favorites],chat:['상담 내역',chatHistory]}[type];const[title,items]=conf
  return <UserPageShell><PageTitle title={title} backTo="/mypage"/>{items.length===0?<EmptyState title="아직 내역이 없습니다." description="활동 후 이곳에서 바로 확인할 수 있습니다."/>:<section className="content-card"><div className="content-card__body my-list-page">{type==='chat'?items.map(x=><Link className="my-chat-row" to={x.type==='HUMAN'?`/inquiries/${x.id}/chat`:`/chatbot?conversation=${x.id}`} key={x.id}><div><strong>{x.type==='HUMAN'?'학생회 · ':''}{x.title}</strong><p>{x.preview}</p></div><span>{x.updatedAt&&String(x.updatedAt).includes('T')?new Date(x.updatedAt).toLocaleString('ko-KR'):x.updatedAt}</span></Link>):items.map(x=><div className="my-activity-row" key={x.id}><img src={x.imageUrl} alt=""/><div><strong>{x.title}</strong><p>{type==='cancellations'?`취소일 ${new Date(x.cancelledAt).toLocaleDateString('ko-KR')}`:type==='favorites'?x.summary:`신청일 ${new Date(x.appliedAt).toLocaleDateString('ko-KR')}`}</p><StatusBadge tone={type==='cancellations'?'gray':type==='favorites'?'red':'green'}>{type==='cancellations'?'취소 완료':type==='favorites'?'관심 이벤트':x.status==='PAID'?'결제 완료':'신청 완료'}</StatusBadge></div><div className="my-activity-row__action">{type==='applications'&&<><Link className="secondary-btn" to={`/events/${x.eventId}`}>상세 보기</Link><Link className="ghost-btn" to={`/refund/preview?eventId=${x.eventId}`}>신청 취소</Link></>}{type==='favorites'&&<Link className="primary-btn" to={`/events/${x.id}`}>이벤트 보기</Link>}{type==='cancellations'&&<span>환불 {x.refundAmount.toLocaleString()}원</span>}</div></div>)}</div></section>}</UserPageShell>
}
