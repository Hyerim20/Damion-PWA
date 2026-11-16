import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  ReceiptText,
  RotateCcw,
} from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { paymentApi } from '../../api/paymentApi'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './PaymentPages.css'

const STATUS = {
  DONE: {
    label: '결제 완료',
    tone: 'success',
    Icon: CheckCircle2,
    description: '결제 승인과 이벤트 신청이 완료됐어요.',
  },
  READY: {
    label: '결제 대기',
    tone: 'waiting',
    Icon: Clock3,
    description: '아직 결제가 완료되지 않았어요.',
  },
  PROCESSING: {
    label: '승인 처리 중',
    tone: 'progress',
    Icon: Clock3,
    description: '결제 승인 결과를 확인하고 있어요.',
  },
  UNKNOWN: {
    label: '결제 확인 중',
    tone: 'progress',
    Icon: Clock3,
    description: '결제사 기록을 안전하게 확인하고 있어요.',
  },
  REVIEW: {
    label: '확인 필요',
    tone: 'warning',
    Icon: AlertCircle,
    description: '관리자가 결제 상태를 확인하고 있어요.',
  },
  CANCEL_PENDING: {
    label: '환불 처리 중',
    tone: 'progress',
    Icon: RotateCcw,
    description: '결제 취소 결과를 확인하고 있어요.',
  },
  CANCELLED: {
    label: '환불 완료',
    tone: 'neutral',
    Icon: RotateCcw,
    description: '결제 취소와 환불 처리가 완료됐어요.',
  },
  FAILED: {
    label: '결제 실패',
    tone: 'danger',
    Icon: AlertCircle,
    description: '결제가 완료되지 않았어요.',
  },
  EXPIRED: {
    label: '결제 시간 만료',
    tone: 'neutral',
    Icon: Clock3,
    description: '결제 가능 시간이 지났어요.',
  },
}
const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString('ko-KR', {
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '방금 전'

export default function PaymentHistoryPage() {
  const { events } = useAppState()
  const [orders, setOrders] = useState([]),
    [error, setError] = useState(''),
    [copied, setCopied] = useState('')
  useEffect(() => {
    let live = true
    const load = () =>
      paymentApi
        .orders()
        .then((x) => {
          if (live) {
            setOrders(x)
            setError('')
          }
        })
        .catch((e) => {
          if (live) setError(e.message)
        })
    load()
    const timer = setInterval(load, 5000)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [])
  const paidTotal = orders
    .filter((o) => o.status === 'DONE')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0)
  const copyOrder = async (id) => {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(id)
      setTimeout(() => setCopied(''), 1600)
    } catch {}
  }
  return (
    <UserPageShell>
      <PageTitle
        title="결제 내역"
        description="결제 승인과 환불 처리 상태를 확인할 수 있어요."
        backTo="/mypage"
      />
      {orders.length > 0 && (
        <section className="payment-history-summary" aria-label="결제 요약">
          <div>
            <span>완료된 결제</span>
            <strong>{orders.filter((o) => o.status === 'DONE').length}건</strong>
          </div>
          <div>
            <span>결제 완료 금액</span>
            <strong>{paidTotal.toLocaleString()}원</strong>
          </div>
        </section>
      )}
      {error && (
        <p className="payment-error" role="alert">
          {error}
        </p>
      )}
      <div className="payment-history-list">
        {orders.map((o) => {
          const state = STATUS[o.status] || STATUS.REVIEW
          const Icon = state.Icon
          const event = events.find((e) => Number(e.id) === Number(o.eventId))
          return (
            <article className="payment-history-card" key={o.id}>
              <div className="payment-history-card__icon" data-tone={state.tone}>
                <Icon size={21} />
              </div>
              <div className="payment-history-card__main">
                <div className="payment-history-card__top">
                  <div>
                    <span className="payment-history-card__date">{formatDate(o.createdAt)}</span>
                    <h2>{event?.title || `이벤트 #${o.eventId}`}</h2>
                  </div>
                  <span className="payment-status-badge" data-tone={state.tone}>
                    {state.label}
                  </span>
                </div>
                <strong className="payment-history-card__amount">
                  {Number(o.amount || 0).toLocaleString()}원
                </strong>
                <p className="payment-history-card__description">
                  {o.message || state.description}
                </p>
                <div className="payment-history-card__footer">
                  <button
                    type="button"
                    className="payment-order-copy"
                    onClick={() => copyOrder(o.id)}
                    aria-label="주문번호 복사"
                  >
                    <ReceiptText size={14} />
                    <span>{o.id.slice(0, 15)}…</span>
                    <Copy size={13} />
                    {copied === o.id && <em>복사됨</em>}
                  </button>
                  <Link
                    className="payment-detail-link"
                    to={`/payments/success?orderId=${encodeURIComponent(o.id)}`}
                  >
                    상세 보기 <ChevronRight size={15} />
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {!orders.length && !error && (
        <section className="payment-history-empty">
          <div>
            <ReceiptText size={25} />
          </div>
          <h2>아직 결제 내역이 없어요</h2>
          <p>유료 이벤트를 신청하면 결제 진행 상태가 여기에 표시됩니다.</p>
          <Link className="secondary-btn" to="/events">
            이벤트 둘러보기
          </Link>
        </section>
      )}
    </UserPageShell>
  )
}
