import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import { paymentApi } from '../../api/paymentApi'
import './UserPages.css'
import './RefundFlowPage.css'
export default function RefundFlowPage({ step = 1 }) {
  const [params] = useSearchParams(),
    navigate = useNavigate()
  const eventId = Number(params.get('eventId'))
  const { cancelEvent, refreshMe, cancellations } = useAppState()
  const [preview, setPreview] = useState(null),
    [order, setOrder] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [agree, setAgree] = useState(false)
  const guard = useRef(false)
  useEffect(() => {
    let active = true
    Promise.all([paymentApi.refund(eventId), paymentApi.orders()])
      .then(([p, orders]) => {
        if (active) {
          setPreview(p)
          setOrder(
            orders.find(
              (o) =>
                o.eventId === eventId &&
                ['DONE', 'CANCEL_PENDING', 'CANCELLED', 'REVIEW'].includes(o.status),
            ),
          )
        }
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
    return () => {
      active = false
    }
  }, [eventId])
  const confirm = async () => {
    if (guard.current || !agree) return
    guard.current = true
    setBusy(true)
    setError('')
    try {
      if (order) {
        const result = await paymentApi.cancel(order.id)
        setOrder(result)
        if (result.status !== 'CANCELLED') {
          setError('환불 결과를 확인하고 있습니다. 결제 진행 내역에서 상태를 확인해 주세요.')
          return
        }
      } else await cancelEvent(eventId, preview.refundAmount)
      await refreshMe()
      navigate(`/refund/complete?eventId=${eventId}`, { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      guard.current = false
      setBusy(false)
    }
  }
  const completed =
    order?.status === 'CANCELLED' || cancellations.some((c) => c.eventId === eventId)
  return (
    <UserPageShell compact>
      <PageTitle
        title={step === 3 ? '취소 처리 결과' : '신청 취소'}
        backTo="/mypage/applications"
      />
      <section className="content-card">
        <div className="content-card__body">
          <h2>{preview?.title || '신청 정보 확인 중'}</h2>
          {preview && (
            <>
              <p>결제 금액 {preview.paidAmount.toLocaleString()}원</p>
              <p>
                서버 계산 환불 예정 금액 <strong>{preview.refundAmount.toLocaleString()}원</strong>
              </p>
              <p>{preview.policy}</p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {step === 1 && preview && (
            <Link className="primary-btn" to={`/refund/confirm?eventId=${eventId}`}>
              취소 계속하기
            </Link>
          )}
          {step === 2 && (
            <>
              <label className="agreement-check">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                취소 정책과 예상 환불액을 확인했습니다.
              </label>
              <button
                className="danger-btn"
                disabled={!preview || busy || !agree}
                onClick={confirm}
              >
                {busy ? '취소 처리 중…' : '신청 취소하기'}
              </button>
            </>
          )}
          {step === 3 && (
            <p role="status">
              {completed ? '신청이 취소되었습니다.' : '취소 완료가 확인되지 않았습니다.'}
            </p>
          )}
          <div className="refund-actions">
            <Link to="/mypage/cancellations">취소내역 보기</Link>
            <Link to="/mypage/payments">결제 진행 내역</Link>
          </div>
        </div>
      </section>
    </UserPageShell>
  )
}
