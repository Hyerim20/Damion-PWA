import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './RefundFlowPage.css'

const steps=['예상 환불금','취소 확인','처리 완료']
export default function RefundFlowPage({step=1}){
  const [params]=useSearchParams(); const navigate=useNavigate(); const {events,applications,cancellations,cancelEvent}=useAppState()
  const eventId=Number(params.get('eventId')||applications[0]?.eventId||1)
  const app=applications.find(x=>x.eventId===eventId)
  const existingCancellation=cancellations.find(x=>x.eventId===eventId)
  const event=events.find(x=>x.id===eventId)??events[0]
  const paid=app?.amount??(existingCancellation?.refundAmount?Math.round(existingCancellation.refundAmount/.7):0)
  const rate=paid>0?70:100
  const refund=existingCancellation?.refundAmount??Math.round(paid*rate/100)
  const q=`?eventId=${eventId}`
  const confirmCancel=async()=>{try{await cancelEvent(eventId,refund);navigate(`/refund/complete${q}`)}catch(e){alert(e.message)}}
  return <UserPageShell compact>
    <PageTitle title={`신청 취소 ${step}단계`} description="환불 정책에 따라 현재 시점의 환불 금액을 계산합니다." backTo={step===1?'/mypage/applications':step===2?`/refund/preview${q}`:'/'}/>
    <div className="refund-stepper">{steps.map((x,i)=><div className={step===i+1?'active':step>i+1?'done':''} key={x}><span>{i+1}</span><b>{x}</b></div>)}</div>
    {step===1&&<section className="content-card refund-flow-card"><div className="content-card__header"><h2>예상 환불 금액</h2></div><div className="content-card__body"><dl className="refund-price-summary"><div><dt>이벤트</dt><dd>{event.title}</dd></div><div><dt>결제 금액</dt><dd>{paid.toLocaleString()}원</dd></div><div><dt>현재 적용 환불율</dt><dd>{rate}%</dd></div><div className="refund-total"><dt>예상 환불액</dt><dd>{refund.toLocaleString()}원</dd></div></dl><div className="refund-rule-note"><AlertTriangle size={17}/><span>{paid>0?'현재 데모 Rule 기준 70% 환불 구간입니다. 실제 취소 시점에 다시 계산됩니다.':'무료 이벤트이므로 결제 환불액은 없습니다.'}</span></div><div className="refund-actions"><Link className="secondary-btn" to="/mypage/applications">돌아가기</Link><Link className="primary-btn" to={`/refund/confirm${q}`}>취소 계속하기</Link></div></div></section>}
    {step===2&&<section className="content-card refund-flow-card"><div className="content-card__header"><h2>최종 취소 확인</h2></div><div className="content-card__body"><div className="refund-final-price"><span>최종 환불 예정 금액</span><strong>{refund.toLocaleString()}원</strong></div><div className="form-field"><label>취소 사유</label><select defaultValue="schedule"><option value="schedule">개인 일정 변경</option><option value="health">건강상의 이유</option><option value="duplicate">중복 신청</option><option value="other">기타</option></select></div><label className="agreement-check danger-agree"><input type="checkbox" defaultChecked/> 취소 후 신청 상태는 되돌릴 수 없음을 확인했습니다.</label><div className="refund-actions"><Link className="secondary-btn" to={`/refund/preview${q}`}>이전</Link><button className="danger-btn" onClick={confirmCancel}>신청 취소하기</button></div></div></section>}
    {step===3&&<section className="content-card refund-flow-card refund-complete"><CheckCircle2 size={62}/><h2>신청이 취소되었습니다.</h2><p>환불 요청이 정상적으로 접수되었습니다.</p><dl className="refund-price-summary"><div><dt>이벤트</dt><dd>{event.title}</dd></div><div><dt>환불 예정 금액</dt><dd>{refund.toLocaleString()}원</dd></div><div><dt>환불 상태</dt><dd className="success-highlight">처리 요청 완료</dd></div></dl><div className="refund-actions"><Link className="secondary-btn" to="/">홈으로</Link><Link className="primary-btn" to="/mypage/cancellations">취소내역 보기</Link></div></section>}
  </UserPageShell>
}
