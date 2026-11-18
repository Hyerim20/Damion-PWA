import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import { activityApi } from '../../api/activityApi'
import { paymentApi } from '../../api/paymentApi'
import './UserPages.css'
import './ResultPage.css'
export default function PaymentResultPage({ success = true }) {
  const [params] = useSearchParams()
  const orderId = params.get('orderId'),
    key = params.get('paymentKey'),
    amount = Number(params.get('amount')),
    eventId = Number(params.get('eventId'))
  const [result, setResult] = useState(null),
    [error, setError] = useState('')
  const confirmation = useRef(null)
  useEffect(() => {
    let stopped = false,
      timer
    async function check() {
      try {
        if (!success) {
          setResult({ status: 'FAILED' })
          return
        }
        if (orderId) {
          if (key && !confirmation.current)
            confirmation.current = paymentApi.confirm({ orderId, paymentKey: key, amount })
          const initial = confirmation.current
            ? await confirmation.current
            : await paymentApi.order(orderId)
          async function poll(order) {
            if (stopped) return
            setResult(order)
            if (['READY', 'PROCESSING', 'UNKNOWN', 'CANCEL_PENDING'].includes(order.status))
              timer = setTimeout(async () => {
                try {
                  await poll(await paymentApi.order(orderId))
                } catch (e) {
                  if (!stopped) setError(e.message)
                }
              }, 5000)
          }
          await poll(initial)
        } else {
          const parts = await activityApi.participations()
          if (!stopped)
            setResult({
              status: parts.some(
                (p) => Number(p.eventId) === eventId && ['APPLIED', 'PAID'].includes(p.status),
              )
                ? 'DONE'
                : 'FAILED',
            })
        }
      } catch (e) {
        if (!stopped) setError(e.message)
      }
    }
    check()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [success, orderId, key, amount, eventId])
  const done = result?.status === 'DONE',
    pending =
      !error &&
      (!result || ['READY', 'PROCESSING', 'UNKNOWN', 'CANCEL_PENDING'].includes(result.status))
  return (
    <UserPageShell compact>
      <div className="result-card content-card">
        <h1>
          {done
            ? '신청이 완료되었습니다.'
            : pending
              ? '결제 상태를 확인하고 있습니다.'
              : '처리 상태를 확인해 주세요.'}
        </h1>
        <p role={error ? 'alert' : 'status'}>
          {error ||
            result?.message ||
            (done
              ? '서버에서 결제 승인과 참가 확정을 확인했습니다.'
              : pending
                ? '중복 결제를 시도하지 마세요. 서버가 결제사 기록을 확인합니다.'
                : '신청이 확정되지 않았습니다.')}
        </p>
        <div className="result-card__summary">{result?.status || '확인 중'}</div>
        <Link className="primary-btn" to="/mypage/applications">
          신청내역 보기
        </Link>
        <Link className="secondary-btn" to="/mypage/payments">
          결제 진행 내역
        </Link>
      </div>
    </UserPageShell>
  )
}
