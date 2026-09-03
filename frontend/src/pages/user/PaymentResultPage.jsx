import { useEffect, useMemo, useRef } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './ResultPage.css'

export default function PaymentResultPage({success=true}){
  const [params]=useSearchParams(); const eventId=Number(params.get('eventId')||1)
  const {events,session,applyEvent}=useAppState();
  const event=useMemo(()=>events.find(e=>e.id===eventId)??events[0],[eventId,events])
  const amount=session.user.feePaid?event.paidPrice:event.unpaidPrice
 const appliedRef=useRef(false)
  useEffect(()=>{if(success&&!appliedRef.current&&params.get('applied')!=='1'){applyEvent(event,amount).catch(console.error);appliedRef.current=true}},[success,event,amount,applyEvent,params])
  return <UserPageShell compact><div className="result-card content-card">{success?<CheckCircle2 className="result-card__success" size={64}/>:<XCircle className="result-card__fail" size={64}/>}<h1>{success?'신청이 완료되었습니다.':'결제를 완료하지 못했습니다.'}</h1><p>{success?'신청 내역은 마이페이지에서 언제든 확인할 수 있습니다.':'결제 정보 또는 네트워크 상태를 확인하고 다시 시도해 주세요.'}</p><div className="result-card__summary"><span>처리 상태</span><strong>{success?'신청 완료':'결제 실패'}</strong></div><div className="result-card__buttons"><Link className="secondary-btn" to="/events">이벤트 보기</Link><Link className="primary-btn" to={success?'/mypage/applications':`/events/${event.id}`}>{success?'신청내역 보기':'다시 시도'}</Link></div></div></UserPageShell>
}
