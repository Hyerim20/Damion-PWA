import { useEffect, useMemo, useRef, useState } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { chatApi, mapServerConversation } from '../../api/chatApi'
import { connectChatSocket } from '../../api/chatSocket'
import './AdminPages.css'
const statusLabel = (s) => (s === 'WAITING' ? '답변 대기' : s === 'CLOSED' ? '완료' : '진행 중')
const tone = (s) => (s === 'WAITING' ? 'orange' : s === 'CLOSED' ? 'green' : 'blue')
const resolveAdminRole = (message, conversationUserId) => {
  if (message?.role === 'system') return 'system'
  if (
    message?.senderUserId != null &&
    conversationUserId != null &&
    Number(message.senderUserId) === Number(conversationUserId)
  )
    return 'user'
  if (message?.role === 'user') return 'user'
  return 'council'
}
export default function AdminInquiriesPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('전체')
  const [activeId, setActiveId] = useState(null)
  const [reply, setReply] = useState('')
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const socketRef = useRef(null)
  const load = async () => {
    try {
      const rows = (await chatApi.adminAll()).map(mapServerConversation)
      setItems(rows)
      setActiveId((id) => id ?? rows[0]?.id ?? null)
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
    const socket = connectChatSocket({
      onAdminActivity: () => load(),
      onConnect: () => {
        setConnected(true)
        setError('')
      },
      onDisconnect: () => setConnected(false),
      onError: (e) => {
        setConnected(false)
        setError(e.message)
      },
    })
    socketRef.current = socket
    return () => socket.close()
  }, [])
  const visible = useMemo(
    () =>
      items.filter(
        (x) =>
          filter === '전체' ||
          (filter === '답변 대기'
            ? x.status === 'WAITING'
            : filter === '진행 중'
              ? x.status === 'IN_PROGRESS'
              : x.status === 'CLOSED'),
      ),
    [items, filter],
  )
  const active = items.find((x) => String(x.id) === String(activeId)) || visible[0]
  const submit = async (close = false) => {
    if (!active || !reply.trim()) return
    const text = reply.trim()
    setReply('')
    try {
      if (socketRef.current?.connected()) socketRef.current.send(active.id, text, close)
      else {
        await chatApi.adminSend(active.id, text, close)
        await load()
      }
    } catch (e) {
      setError(e.message)
    }
  }
  return (
    <AdminShell title="상담 / 문의">
      <div className="admin-filter-row">
        {['전체', '답변 대기', '진행 중', '완료'].map((x) => (
          <button key={x} className={filter === x ? 'active' : ''} onClick={() => setFilter(x)}>
            {x}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 15 }}>
          {connected ? '실시간 연결됨' : '실시간 재연결 중'}
        </span>
      </div>
      {error && (
        <div
          className="admin-section-card"
          style={{ padding: 12, color: '#b42318', marginBottom: 12 }}
        >
          {error}
        </div>
      )}
      <div className="admin-inquiry-layout">
        <section className="admin-section-card">
          <div className="admin-section-card__body">
            {visible.length === 0 ? (
              <div className="admin-calendar-empty">상담이 없습니다.</div>
            ) : (
              visible.map((q) => (
                <button
                  className={`admin-inquiry-row ${String(active?.id) === String(q.id) ? 'active' : ''}`}
                  key={q.id}
                  onClick={() => setActiveId(q.id)}
                >
                  <div>
                    <StatusBadge tone={tone(q.status)}>{statusLabel(q.status)}</StatusBadge>
                    <strong>
                      #{q.id} {q.title}
                    </strong>
                    <span>
                      {q.userName} ·{' '}
                      {q.updatedAt ? new Date(q.updatedAt).toLocaleString('ko-KR') : ''}
                    </span>
                  </div>
                  <p>{q.preview}</p>
                </button>
              ))
            )}
          </div>
        </section>
        <aside className="admin-section-card">
          <div className="admin-section-card__head">
            <h2>문의 상세</h2>
          </div>
          <div className="admin-section-card__body">
            {active ? (
              <>
                <div className="admin-chat-thread">
                  {(active.messages ?? []).map((m) => {
                    const role = resolveAdminRole(m, active.userId)
                    return (
                      <div className={`admin-chat-message admin-chat-message--${role}`} key={m.id}>
                        <b>
                          {role === 'user'
                            ? `${active.userName || '학생'}`
                            : role === 'council'
                              ? '학생회'
                              : '시스템'}
                        </b>
                        <p>{m.text}</p>
                        <span>
                          {m.createdAt ? new Date(m.createdAt).toLocaleString('ko-KR') : ''}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="admin-form-field">
                  <label>답변</label>
                  <textarea
                    value={reply}
                    disabled={active.status === 'CLOSED'}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder={
                      active.status === 'CLOSED' ? '종료된 상담입니다.' : '답변 내용을 입력하세요.'
                    }
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 10 }}>
                  <button
                    className="admin-secondary"
                    disabled={active.status === 'CLOSED'}
                    onClick={() => submit(false)}
                  >
                    실시간 답변 보내기
                  </button>
                  <button
                    className="admin-primary"
                    disabled={active.status === 'CLOSED'}
                    onClick={() => submit(true)}
                  >
                    답변 후 완료
                  </button>
                </div>
              </>
            ) : (
              <div className="admin-calendar-empty">문의를 선택해 주세요.</div>
            )}
          </div>
        </aside>
      </div>
    </AdminShell>
  )
}
