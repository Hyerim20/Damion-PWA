import { useMemo } from 'react'
import { Heart, MapPin, CalendarDays, Users, ShieldCheck, WalletCards, CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './EventDetailPage.css'

const fmt=iso=>new Date(iso).toLocaleString('ko-KR',{month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit'})
export default function EventDetailPage(){
  const {id}=useParams();
  const {events,session,isFavorite,toggleFavorite,isApplied}=useAppState();
  const event=useMemo(()=>events.find(x=>x.id===Number(id))??events[0],[id,events]);
  const liked=isFavorite(event.id), applied=isApplied(event.id)
  const user=session.user; const amount=user.feePaid?event.paidPrice:event.unpaidPrice
  return <UserPageShell>
    <PageTitle title="이벤트 상세" backTo="/events"/>
    <div className="event-detail-hero content-card">
      <div className="event-detail-hero__image"><img src={event.imageUrl} alt=""/><div className="event-detail-hero__shade"/><div className="event-detail-hero__text"><StatusBadge tone="blue">{event.badgeLabel}</StatusBadge><h1>{event.title}</h1><p>{event.summary}</p></div><button className={`event-detail-like ${liked?'active':''}`} onClick={async()=>{try{await toggleFavorite(event.id)}catch(e){alert(e.message)}}}><Heart size={23} fill={liked?'currentColor':'none'}/></button></div>
    </div>
    <div className="two-column event-detail-layout">
      <div className="event-detail-main">
        <section className="content-card"><div className="content-card__header"><h2>행사 안내</h2></div><div className="content-card__body"><p className="event-description">{event.description}</p><dl className="event-detail-facts"><div><CalendarDays/><dt>행사 일정</dt><dd>{fmt(event.startAt)} ~ {fmt(event.endAt)}</dd></div><div><MapPin/><dt>장소</dt><dd>{event.location}</dd></div><div><Users/><dt>정원</dt><dd>{event.capacity?`${event.appliedCount}명 신청 / ${event.capacity}명`:'제한 없음'}</dd></div><div><ShieldCheck/><dt>참여 조건</dt><dd>{event.requireFeePaid?'학생회비 납부 인증 필요':'회원가입 사용자'}</dd></div></dl></div></section>
        <section className="content-card"><div className="content-card__header"><h2>참여 혜택 및 안내</h2></div><div className="content-card__body"><ul className="benefit-list">{event.benefits.map(x=><li key={x}>{x}</li>)}</ul></div></section>
        {event.refundPolicies.length>0&&<section className="content-card"><div className="content-card__header"><h2>취소 및 환불 정책</h2></div><div className="content-card__body"><div className="refund-policy-list">{event.refundPolicies.map(p=><div key={p.label}><span>{p.label}</span><strong>{p.rate}% 환불</strong></div>)}</div></div></section>}
      </div>
      <aside className="content-card event-apply-card">
        <div className="content-card__header"><h2>신청 정보</h2></div>
        <div className="content-card__body">
          <div className="user-status-line"><span>{user.name}님</span><StatusBadge tone={user.feePaid?'green':'red'}>{user.feePaid?'납부자':'미납부자'}</StatusBadge><StatusBadge tone={user.identityVerified?'blue':'gray'}>{user.identityVerified?'인증완료':'미인증'}</StatusBadge></div>
          <div className="apply-price-box"><span>회원님 적용 금액</span><strong>{amount===0?'무료':`${amount.toLocaleString()}원`}</strong>{event.paidPrice!==event.unpaidPrice&&<small>납부자 {event.paidPrice.toLocaleString()}원 · 미납부자 {event.unpaidPrice.toLocaleString()}원</small>}</div>
          <dl className="apply-mini-info"><div><dt>신청 기간</dt><dd>{fmt(event.applyStartAt)}<br/>~ {fmt(event.applyEndAt)}</dd></div><div><dt>신청 현황</dt><dd>{event.capacity?`${event.appliedCount}/${event.capacity}명`:'상시 신청'}</dd></div></dl>
          {applied?<Link className="primary-btn wide-btn" to="/mypage/applications"><CheckCircle2 size={17}/>이미 신청한 이벤트입니다</Link>:<Link className="primary-btn wide-btn" to={`/events/${event.id}/apply`}><WalletCards size={17}/>{amount===0?'신청하기':'신청 및 결제하기'}</Link>}
        </div>
      </aside>
    </div>
  </UserPageShell>
}
