import { ArrowRight, BellRing, Megaphone, MessageCircleQuestion, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'
import './AdminAttentionPopup.css'

const seenKey = (userId) => `damoim.admin-attention.seen.${userId}`
function readSeen(userId) {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(seenKey(userId)) || '[]').map(String))
  } catch {
    return new Set()
  }
}
function rememberSeen(userId, key) {
  const seen = readSeen(userId)
  seen.add(String(key))
  sessionStorage.setItem(seenKey(userId), JSON.stringify([...seen].slice(-200)))
}

export default function AdminAttentionPopup() {
  const { session, adminNotifications, operationRecommendations, markAdminNotificationRead } =
    useAppState()
  const [active, setActive] = useState(null)
  const navigate = useNavigate()
  const userId = session.user?.id
  useEffect(() => {
    if (!session.loggedIn || session.user?.role !== 'ADMIN' || !userId) {
      setActive(null)
      return
    }
    if (active) return
    const seen = readSeen(userId)
    const inquiry = adminNotifications.find(
      (n) => !n.read && n.type === 'INQUIRY' && !seen.has(`notification:${n.id}`),
    )
    if (inquiry) {
      const key = `notification:${inquiry.id}`
      rememberSeen(userId, key)
      setActive({ kind: 'INQUIRY', key, item: inquiry })
      return
    }
    const now = Date.now()
    const visibleRecommendations = operationRecommendations.filter((item) => {
      const deadline = item.deadline ? new Date(item.deadline).getTime() : null
      return (
        item.type === 'EVENT' &&
        item.rate < 100 &&
        (!deadline || deadline >= now) &&
        !seen.has(`recommendation:${item.key}`)
      )
    })
    const recommendation =
      visibleRecommendations.find((item) => !item.sent) ?? visibleRecommendations[0]
    if (recommendation) {
      const key = `recommendation:${recommendation.key}`
      rememberSeen(userId, key)
      setActive({ kind: 'RECOMMENDATION', key, item: recommendation })
    }
  }, [
    active,
    adminNotifications,
    operationRecommendations,
    session.loggedIn,
    session.user?.role,
    userId,
  ])
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => setActive(null), 6500)
    return () => clearTimeout(timer)
  }, [active?.key])
  if (!active) return null
  const inquiry = active.kind === 'INQUIRY'
  const item = active.item
  const open = async () => {
    if (inquiry) await markAdminNotificationRead(item.id)
    setActive(null)
    navigate(inquiry ? item.to || '/admin/inquiries' : item.targetUrl || '/admin')
  }
  return (
    <div className="admin-attention-backdrop" role="presentation">
      <aside
        className={`admin-attention-popup admin-attention-popup--${inquiry ? 'inquiry' : 'promotion'}`}
        role="dialog"
        aria-modal="true"
        aria-live="assertive"
        aria-label={inquiry ? '새 상담 문의' : '운영 홍보 추천'}
      >
        <button
          className="admin-attention-popup__close"
          onClick={() => setActive(null)}
          aria-label="팝업 닫기"
        >
          <X size={19} />
        </button>
        <div className="admin-attention-popup__icon">
          {inquiry ? <MessageCircleQuestion size={28} /> : <Megaphone size={28} />}
          <i />
        </div>
        <div className="admin-attention-popup__eyebrow">
          {inquiry ? (
            <>
              <BellRing size={14} /> 새 상담 알림
            </>
          ) : (
            <>
              <Megaphone size={14} /> 능동 운영 추천
            </>
          )}
        </div>
        <h2>{inquiry ? item.title : `${item.title} 홍보가 필요합니다.`}</h2>
        <p>{inquiry ? item.body : item.reason}</p>
        {!inquiry && (
          <div className="admin-attention-popup__metric">
            <div>
              <i style={{ width: `${Math.min(100, item.rate)}%` }} />
            </div>
            <strong>
              {item.metricLabel} {item.rate}%
            </strong>
            <span>
              {item.currentCount}/{item.targetCount}명
            </span>
          </div>
        )}
        <div className="admin-attention-popup__actions">
          <button className="admin-attention-popup__primary" onClick={open}>
            {inquiry ? '상담 확인하기' : '홍보 검토하기'} <ArrowRight size={16} />
          </button>
          <button className="admin-attention-popup__later" onClick={() => setActive(null)}>
            나중에 보기
          </button>
        </div>
        <small>
          {inquiry
            ? '답변 대기 상담은 상담/문의 메뉴에서도 확인할 수 있습니다.'
            : '대시보드 운영 추천에서 미참여자에게 홍보 알림을 보낼 수 있습니다.'}
        </small>
      </aside>
    </div>
  )
}
