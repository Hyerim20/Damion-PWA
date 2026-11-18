import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import { paymentApi, waitForAdmission, loadToss } from '../../api/paymentApi'
import { useApplicationBlockReason } from '../../hooks/useApplicationBlockReason'
import './UserPages.css'
import './PaymentPages.css'

function customerKey(userId) {
  const storageKey = `damoim.toss-customer.${userId}`
  let value = localStorage.getItem(storageKey)
  if (!value) {
    value = crypto.randomUUID()
    localStorage.setItem(storageKey, value)
  }
  return value
}

export default function PaymentPage() {
  const { eventId } = useParams(),
    navigate = useNavigate()
  const { events, session } = useAppState()
  const event = events.find((e) => e.id === Number(eventId))
  const block = useApplicationBlockReason(event)
  const amount = Number(session.user?.feePaid ? event?.paidPrice : event?.unpaidPrice) || 0
  const [config, setConfig] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [queue, setQueue] = useState(null),
    [ready, setReady] = useState(false)
  const guard = useRef(false),
    controller = useRef(null),
    widgetsRef = useRef(null)
  useEffect(() => {
    paymentApi
      .config()
      .then(setConfig)
      .catch((e) => setError(e.message))
    return () => controller.current?.abort()
  }, [])
  useEffect(() => {
    let active = true
    async function render() {
      if (!config?.enabled || !event || amount <= 0 || !session.user?.id) return
      try {
        setReady(false)
        setError('')
        const TossPayments = await loadToss()
        if (!active) return
        const widgets = TossPayments(config.clientKey).widgets({
          customerKey: customerKey(session.user.id),
        })
        await widgets.setAmount({ currency: 'KRW', value: amount })
        await Promise.all([
          widgets.renderPaymentMethods({
            selector: '#toss-payment-methods',
            variantKey: 'DEFAULT',
          }),
          widgets.renderAgreement({ selector: '#toss-agreement', variantKey: 'AGREEMENT' }),
        ])
        if (active) {
          widgetsRef.current = widgets
          setReady(true)
        }
      } catch (e) {
        if (active) setError(e.message || '토스 결제 UI를 불러오지 못했습니다.')
      }
    }
    render()
    return () => {
      active = false
      widgetsRef.current = null
      setReady(false)
      const methods = document.querySelector('#toss-payment-methods'),
        agreement = document.querySelector('#toss-agreement')
      if (methods) methods.innerHTML = ''
      if (agreement) agreement.innerHTML = ''
    }
  }, [config?.enabled, config?.clientKey, event?.id, amount, session.user?.id])
  const pay = async () => {
    if (guard.current || !widgetsRef.current || !event) return
    guard.current = true
    setBusy(true)
    setError('')
    controller.current = new AbortController()
    try {
      await waitForAdmission(setQueue, controller.current.signal)
      const order = await paymentApi.create(event.id)
      if (order.status !== 'READY') {
        navigate(`/payments/success?orderId=${order.id}`)
        return
      }
      await widgetsRef.current.setAmount({ currency: 'KRW', value: order.amount })
      await widgetsRef.current.requestPayment({
        orderId: order.id,
        orderName: event.title.slice(0, 100),
        successUrl: window.location.origin + '/payments/success',
        failUrl: window.location.origin + '/payments/fail',
        customerEmail: session.user.email,
        customerName: session.user.name,
        customerMobilePhone: session.user.phone?.replace(/[^0-9]/g, '') || undefined,
      })
    } catch (e) {
      setError(e.message || '결제를 시작하지 못했습니다.')
    } finally {
      guard.current = false
      setBusy(false)
    }
  }
  return (
    <UserPageShell compact>
      <PageTitle
        title="결제"
        description="토스 주문서형 테스트 결제로 안전하게 신청합니다."
        backTo={`/events/${eventId}`}
      />
      <section className="content-card">
        <div className="content-card__body">
          <h2>{event?.title || '이벤트 확인 중'}</h2>
          <p>
            테스트 결제이므로 실제 금액은 청구되지 않습니다. 서버는 저장된 주문 금액과 토스 승인
            금액이 일치할 때만 신청을 확정합니다.
          </p>
          {config?.enabled && amount > 0 && (
            <>
              <div id="toss-payment-methods" className="toss-payment-area" />
              <div id="toss-agreement" className="toss-agreement-area" />
            </>
          )}
          {queue && !queue.admitted && (
            <div role="status" className="payment-widget-placeholder">
              <strong>내 앞에 {queue.position}명이 기다리고 있어요</strong>
              <p>순서가 되면 자동으로 결제를 준비합니다.</p>
              <button onClick={() => controller.current?.abort()}>대기 중단</button>
            </div>
          )}
          {config && !config.enabled && (
            <p role="status">결제 서비스 준비 중입니다. 주문서형 테스트 키를 확인해 주세요.</p>
          )}
          {error && (
            <p role="alert" className="payment-error">
              {error}
            </p>
          )}
          <button
            className="primary-btn wide-btn"
            disabled={busy || !ready || Boolean(block)}
            onClick={pay}
          >
            {block ||
              (busy
                ? '결제를 준비하고 있습니다…'
                : ready
                  ? '토스 테스트 결제하기'
                  : '결제 UI를 불러오는 중…')}
          </button>
          <Link className="secondary-btn" to="/mypage/payments">
            결제 진행 내역
          </Link>
        </div>
      </section>
    </UserPageShell>
  )
}
