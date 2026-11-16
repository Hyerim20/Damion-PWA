import { waitForAdmission } from '../../api/paymentApi'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useApplicationBlockReason } from '../../hooks/useApplicationBlockReason'
import { applicationBlockReason } from '../../utils/applicationEligibility'
import { eventIsFull } from '../../utils/applicationEligibility'
import { Link, useNavigate, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'

export default function ApplyConfirmPage() {
  const [waiting, setWaiting] = useState(null),
    [busy, setBusy] = useState(false)
  const gate = useRef(null)
  useEffect(() => () => gate.current?.abort(), [])
  const { id } = useParams()
  const navigate = useNavigate()
  const { events, session, applyEvent } = useAppState()
  const user = session.user
  const event = useMemo(() => events.find((x) => x.id === Number(id)) ?? events[0], [id, events])
  const amount = user.feePaid ? event.paidPrice : event.unpaidPrice
  const full = eventIsFull(event)
  const complete = async () => {
    if (!session.loggedIn) return navigate('/login')
    const reason = applicationBlockReason(event)
    if (reason) return alert(reason)
    if (gate.current) return
    gate.current = new AbortController()
    setBusy(true)
    try {
      await waitForAdmission(setWaiting, gate.current.signal)
      const participation = await applyEvent(event, amount)
      if (participation.status === 'WAITING')
        navigate('/mypage/applications', {
          state: {
            notice: `${event.title} 대기 ${participation.waitingPosition}번으로 등록되었습니다.`,
          },
        })
      else if (participation.status === 'PAYMENT_REQUIRED') navigate(`/payments/${event.id}`)
      else navigate(`/payments/success?eventId=${event.id}&applied=1`)
    } catch (e) {
      alert(e.message)
    } finally {
      gate.current = null
      setBusy(false)
    }
  }
  const blockReason = useApplicationBlockReason(event)
  return (
    <UserPageShell compact>
      <PageTitle
        title="신청 정보 확인"
        description="회원가입 정보를 사용하므로 별도의 신청서 작성은 필요하지 않습니다."
        backTo={`/events/${event.id}`}
      />
      <div className="two-column">
        <section className="content-card">
          <div className="content-card__header">
            <h2>신청자 정보</h2>
          </div>
          <div className="content-card__body">
            <dl className="info-list">
              <div className="info-row">
                <dt>이름</dt>
                <dd>{user.name}</dd>
              </div>
              <div className="info-row">
                <dt>학번</dt>
                <dd>{user.studentId}</dd>
              </div>
              <div className="info-row">
                <dt>학교 이메일</dt>
                <dd>{user.email}</dd>
              </div>
              <div className="info-row">
                <dt>전화번호</dt>
                <dd>{user.phone}</dd>
              </div>
              <div className="info-row">
                <dt>회비 상태</dt>
                <dd>
                  <StatusBadge tone={user.feePaid ? 'green' : 'red'}>
                    {user.feePaid ? '납부자' : '미납부자'}
                  </StatusBadge>
                </dd>
              </div>
              <div className="info-row">
                <dt>인증 상태</dt>
                <dd>
                  <StatusBadge tone={user.identityVerified ? 'blue' : 'gray'}>
                    {user.identityVerified ? '인증완료' : '미인증'}
                  </StatusBadge>
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <aside className="content-card">
          <div className="content-card__header">
            <h2>신청 요약</h2>
          </div>
          <div className="content-card__body">
            <div className="list-row">
              <img className="list-row__thumb" src={event.imageUrl} alt="" />
              <div className="list-row__body">
                <strong>{event.title}</strong>
                <p>{event.location}</p>
              </div>
            </div>
            <dl className="info-list">
              <div className="info-row">
                <dt>적용 금액</dt>
                <dd className="price-highlight">
                  {amount === 0 ? '무료' : `${amount.toLocaleString()}원`}
                </dd>
              </div>
              <div className="info-row">
                <dt>참여 자격</dt>
                <dd>{event.requireFeePaid ? '납부자 인증' : '신청 가능'}</dd>
              </div>
              <div className="info-row">
                <dt>현재 상태</dt>
                <dd>{full ? '정원 마감 · 대기 접수 가능' : '자리 신청 가능'}</dd>
              </div>
            </dl>
            <label className="agreement-check">
              <input type="checkbox" defaultChecked /> 이벤트 안내 및 취소/환불 정책을 확인했습니다.
            </label>
            <button
              className="primary-btn wide-btn"
              disabled={busy || Boolean(blockReason)}
              onClick={complete}
            >
              {blockReason ||
                (busy
                  ? `트래픽 대기 ${waiting?.position ?? 0}명`
                  : full
                    ? '대기 신청 완료하기'
                    : amount === 0
                      ? '신청 완료하기'
                      : '자리 확보 후 결제하기')}
            </button>
          </div>
        </aside>
      </div>
    </UserPageShell>
  )
}
