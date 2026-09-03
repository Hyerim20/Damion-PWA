import { useMemo, useState } from 'react'
import { CreditCard, Smartphone, WalletCards } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import './UserPages.css'
import './PaymentPages.css'
import { useAppState } from '../../state/AppStateContext'

export default function PaymentPage(){
 const {eventId}=useParams();const{events,session}=useAppState();const event=useMemo(()=>events.find(x=>x.id===Number(eventId))??events[0],[eventId,events]);const amount=session.user.feePaid?event.paidPrice:event.unpaidPrice;const [method,setMethod]=useState('card')
 return <UserPageShell compact><PageTitle title="결제" description="토스페이먼츠 테스트 결제 화면과 연결될 단계입니다." backTo={`/events/${event.id}/apply`}/><div className="two-column"><section className="content-card"><div className="content-card__header"><h2>결제 수단</h2></div><div className="content-card__body"><div className="payment-methods">{[['card',CreditCard,'신용·체크카드'],['simple',Smartphone,'간편결제'],['transfer',WalletCards,'계좌이체']].map(([key,Icon,label])=><button className={method===key?'active':''} onClick={()=>setMethod(key)} key={key}><Icon/><strong>{label}</strong><span>{key==='card'?'카드사를 선택해 결제합니다.':key==='simple'?'토스페이·카카오페이 등':'실시간 계좌이체'}</span></button>)}</div><div className="payment-widget-placeholder"><WalletCards size={34}/><strong>토스페이먼츠 결제위젯 영역</strong><p>실제 연동 시 이 영역에 결제수단 UI가 렌더링됩니다.</p></div></div></section><aside className="content-card"><div className="content-card__header"><h2>결제 금액</h2></div><div className="content-card__body"><div className="list-row"><img className="list-row__thumb" src={event.imageUrl} alt=""/><div className="list-row__body"><strong>{event.title}</strong><p>{event.location}</p></div></div><dl className="info-list"><div className="info-row"><dt>상품 금액</dt><dd>{amount.toLocaleString()}원</dd></div><div className="info-row"><dt>할인</dt><dd>{session.user.feePaid?'납부자 혜택 적용':'없음'}</dd></div><div className="info-row"><dt>최종 결제</dt><dd className="price-highlight">{amount.toLocaleString()}원</dd></div></dl><Link to={`/payments/success?eventId=${event.id}`} className="primary-btn wide-btn">{amount.toLocaleString()}원 결제하기</Link><Link to={`/payments/fail?eventId=${event.id}`} className="payment-demo-fail">테스트: 실패 화면 보기</Link></div></aside></div></UserPageShell>
}
