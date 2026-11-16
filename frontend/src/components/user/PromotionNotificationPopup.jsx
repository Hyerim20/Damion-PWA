import { ArrowRight, BellRing, CalendarClock, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'
import './PromotionNotificationPopup.css'

const dayKey = () => new Date().toLocaleDateString('en-CA')
const seenKey = (userId) => `damoim.promotion-popup.seen.${userId}`
const muteKey = (userId) => `damoim.promotion-popup.muted.v1.${userId}`

function readSeen(userId) {
  try {
    return new Set(JSON.parse(localStorage.getItem(seenKey(userId)) || '[]').map(String))
  } catch {
    return new Set()
  }
}
function rememberSeen(userId, ids) {
  const seen = readSeen(userId)
  ids.forEach((id) => seen.add(String(id)))
  localStorage.setItem(seenKey(userId), JSON.stringify([...seen].slice(-200)))
}
function playChime() {
  try {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const context = new AudioContext()
    const gain = context.createGain()
    const oscillator = context.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.16)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.3)
    oscillator.addEventListener('ended', () => context.close())
  } catch {
    /* Browser sound policy may block audio before the first user interaction. */
  }
}

export default function PromotionNotificationPopup() {
  const { session, notifications, markNotificationRead } = useAppState()
  const [active, setActive] = useState(null)
  const navigate = useNavigate()
  const userId = session.user?.id

  useEffect(() => {
    if (!session.loggedIn || session.user?.role !== 'STUDENT' || !userId) {
      setActive(null)
      return
    }
    if (localStorage.getItem(muteKey(userId)) === dayKey()) {
      setActive(null)
      return
    }
    if (active) return
    const promotion = notifications.filter((n) => n.type === 'PROMOTION' && !n.read)
    const seen = readSeen(userId)
    const next = promotion.find((n) => !seen.has(String(n.id)))
    if (!next) return
    // Show only the newest promotion instead of opening a chain of popups at login.
    rememberSeen(
      userId,
      promotion.map((n) => n.id),
    )
    setActive(next)
    playChime()
  }, [active, notifications, session.loggedIn, session.user?.role, userId])

  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => setActive(null), 6500)
    return () => clearTimeout(timer)
  }, [active?.id])

  if (!active) return null
  const open = async () => {
    await markNotificationRead(active.id)
    const to = active.to || '/notifications'
    setActive(null)
    navigate(to)
  }
  const muteToday = () => {
    localStorage.setItem(muteKey(userId), dayKey())
    setActive(null)
  }

  return (
    <aside
      className="promotion-popup"
      role="dialog"
      aria-live="assertive"
      aria-label="행사 홍보 알림"
    >
      <div className="promotion-popup__icon">
        <BellRing size={25} />
        <i />
      </div>
      <button
        className="promotion-popup__close"
        onClick={() => setActive(null)}
        aria-label="알림 닫기"
      >
        <X size={18} />
      </button>
      <div className="promotion-popup__eyebrow">
        <CalendarClock size={14} /> 다모임 참여 알림
      </div>
      <h2>{active.title}</h2>
      <p>{active.body}</p>
      <div className="promotion-popup__actions">
        <button className="promotion-popup__primary" onClick={open}>
          자세히 보기 <ArrowRight size={15} />
        </button>
        <button className="promotion-popup__mute" onClick={muteToday}>
          오늘 그만 보기
        </button>
      </div>
      <small>알림센터에서는 언제든 다시 확인할 수 있어요.</small>
    </aside>
  )
}
