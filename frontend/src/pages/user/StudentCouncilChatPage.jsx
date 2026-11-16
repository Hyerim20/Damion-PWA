import { useEffect, useMemo, useRef, useState } from 'react'
import { Headphones, Send, UserRound, Wifi, WifiOff, MessageCirclePlus } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import { chatApi, mapServerConversation } from '../../api/chatApi'
import { connectChatSocket } from '../../api/chatSocket'
import './UserPages.css'
import './ChatbotPage.css'
import './StudentCouncilChatPage.css'

const appendMessage = (conversation, message) => ({
  ...conversation,
  status: message.status ?? conversation.status,
  updatedAt: message.createdAt,
  preview: message.text,
  messages: [
    ...(conversation.messages ?? []).filter((m) => String(m.id) !== String(message.id)),
    message,
  ],
})

function resolveViewerRole(message, viewerId) {
  if (message?.role === 'system') return 'system'
  // 서버가 내려주는 실제 발신자 id가 현재 학생 id와 같으면 반드시 내 메시지다.
  // 이전 버전에서 role 표기가 잘못 저장/캐시된 경우도 화면에서 복구할 수 있다.
  if (
    message?.senderUserId != null &&
    viewerId != null &&
    Number(message.senderUserId) === Number(viewerId)
  )
    return 'user'
  if (message?.role === 'user') return 'user'
  return 'council'
}

export default function StudentCouncilChatPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { conversations, session, escalateToHuman } = useAppState()
  const [input, setInput] = useState('')
  const [serverConversation, setServerConversation] = useState(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [startingNew, setStartingNew] = useState(false)
  const socketRef = useRef(null)
  const sendTimeoutRef = useRef(null)
  const bottomRef = useRef(null)

  const viewerId = session?.user?.id
  const cached = useMemo(
    () => conversations.find((c) => String(c.id) === String(conversationId)),
    [conversations, conversationId],
  )
  const conversation = serverConversation ?? cached

  useEffect(() => {
    let alive = true
    chatApi
      .one(conversationId)
      .then((c) => {
        if (alive) {
          setServerConversation(mapServerConversation(c))
          setError('')
        }
      })
      .catch((e) => alive && setError(e.message))

    const socket = connectChatSocket({
      conversationId,
      onConnect: () => {
        if (alive) {
          setConnected(true)
          setError('')
        }
      },
      onDisconnect: () => alive && setConnected(false),
      onMessage: (m) => {
        if (!alive) return
        if (resolveViewerRole(m, viewerId) === 'user') {
          setSending(false)
          if (sendTimeoutRef.current) clearTimeout(sendTimeoutRef.current)
        }
        setServerConversation((prev) => (prev ? appendMessage(prev, m) : prev))
      },
      onError: (e) => {
        if (alive) {
          setConnected(false)
          setSending(false)
          setError(e.message)
        }
      },
    })
    socketRef.current = socket
    // 실시간 연결이 끊긴 사이에 온 학생회 답변도 놓치지 않도록 3초마다 서버 기록으로 맞춘다.
    const poll = setInterval(() => {
      chatApi
        .one(conversationId)
        .then((c) => {
          if (alive) setServerConversation(mapServerConversation(c))
        })
        .catch(() => {})
    }, 3000)
    return () => {
      alive = false
      clearInterval(poll)
      if (sendTimeoutRef.current) clearTimeout(sendTimeoutRef.current)
      socket.close()
    }
  }, [conversationId, viewerId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [conversation?.messages?.length])

  if (!conversation)
    return (
      <UserPageShell compact>
        <PageTitle title="학생회 상담" backTo="/mypage/chat-history" />
        <section className="content-card">
          <div className="content-card__body">
            {error || '상담을 불러오는 중입니다.'} <Link to="/chatbot">AI 챗봇으로 돌아가기</Link>
          </div>
        </section>
      </UserPageShell>
    )

  const send = async () => {
    const q = input.trim()
    if (!q || sending || conversation.status === 'CLOSED') return
    setInput('')
    setSending(true)
    setError('')
    try {
      if (socketRef.current?.connected()) {
        socketRef.current.send(conversationId, q)
        // 서버 ACK/브로드캐스트가 오지 않는 예외 상황에서 입력이 영구 잠기지 않게 한다.
        sendTimeoutRef.current = setTimeout(() => setSending(false), 5000)
      } else {
        const m = await chatApi.send(conversationId, q)
        setServerConversation((prev) => (prev ? appendMessage(prev, m) : prev))
        setSending(false)
      }
    } catch (e) {
      setSending(false)
      setError(e.message)
    }
  }

  const startNewConversation = async () => {
    if (startingNew) return
    setStartingNew(true)
    setError('')
    try {
      const id = await escalateToHuman(conversation.sourceBotConversationId)
      navigate(`/inquiries/${id}/chat`, { replace: true })
    } catch (e) {
      setError(e.message)
      setStartingNew(false)
    }
  }

  return (
    <UserPageShell compact>
      <PageTitle
        title="학생회 상담"
        description="학생회 담당자와 WebSocket으로 실시간 상담합니다."
        backTo="/chatbot"
        action={
          <Link className="secondary-btn" to="/mypage/chat-history">
            상담 내역
          </Link>
        }
      />
      <div className="chat-layout content-card student-council-chat">
        <div className="chat-head">
          <div>
            <span className="chat-bot-avatar">
              <Headphones size={22} />
            </span>
            <div>
              <strong>학생회 상담</strong>
              <p>
                상담 상태 ·{' '}
                {conversation.status === 'WAITING'
                  ? '답변 대기'
                  : conversation.status === 'CLOSED'
                    ? '종료'
                    : '진행 중'}
              </p>
            </div>
          </div>
          <span className="human-chat-secure">
            {connected ? (
              <>
                <Wifi size={15} /> 실시간 연결
              </>
            ) : (
              <>
                <WifiOff size={15} /> 재연결 중
              </>
            )}
          </span>
        </div>
        {error && <div className="content-card__body chat-inline-error">{error}</div>}
        <div className="chat-body">
          {(conversation.messages ?? []).map((m) => {
            const role = resolveViewerRole(m, viewerId)
            const label = role === 'user' ? '나' : role === 'council' ? '학생회' : '안내'
            return (
              <div className={`chat-message chat-message--${role}`} key={m.id}>
                {role !== 'system' && (
                  <span aria-hidden="true">
                    {role === 'council' ? <Headphones size={17} /> : <UserRound size={17} />}
                  </span>
                )}
                <div className="human-message-content">
                  {role !== 'system' && <b className="human-message-label">{label}</b>}
                  <p>{m.text}</p>
                  {m.createdAt && <small>{new Date(m.createdAt).toLocaleString('ko-KR')}</small>}
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
        {conversation.status === 'CLOSED' ? (
          <div className="closed-chat-action" role="status">
            <div>
              <strong>이 상담은 종료되었습니다.</strong>
              <p>이전 상담 내용은 기록으로 보관됩니다. 추가 문의는 새 상담으로 이어가 주세요.</p>
            </div>
            <button className="primary-btn" onClick={startNewConversation} disabled={startingNew}>
              <MessageCirclePlus size={17} />
              {startingNew ? '새 상담을 여는 중...' : '다시 학생회 연결'}
            </button>
          </div>
        ) : (
          <div className="chat-input">
            <input
              value={input}
              disabled={sending}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) send()
              }}
              placeholder={
                sending ? '메시지를 전송하고 있습니다...' : '학생회에 메시지를 입력하세요...'
              }
            />
            <button onClick={send} disabled={sending || !input.trim()} aria-label="메시지 보내기">
              <Send size={18} />
            </button>
          </div>
        )}
      </div>
    </UserPageShell>
  )
}
