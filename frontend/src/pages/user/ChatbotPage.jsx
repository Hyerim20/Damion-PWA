import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CalendarCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  Headphones,
  History,
  Send,
  Sparkles,
  UserRound,
  Vote,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import { CHATBOT_TOPICS } from '../../utils/chatbotEngine'
import './UserPages.css'
import './ChatbotPage.css'

const topicIcons = {
  application: CalendarCheck,
  payment: CreditCard,
  waitlist: Clock3,
  survey: Vote,
  account: BadgeCheck,
  schedule: CalendarDays,
}
const popularQuestions = [
  '지금 신청 가능한 행사가 뭐야?',
  '내 신청 상태를 알려줘',
  '내 결제 상태를 확인해줘',
  '지금 참여할 수 있는 설문 알려줘',
]

export default function ChatbotPage() {
  const { session, conversations, activeBotConversationId, sendBotMessage, escalateToHuman } =
    useAppState()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const requested = params.get('conversation')
  const conversation = useMemo(
    () =>
      conversations.find(
        (c) => String(c.id) === String(requested || activeBotConversationId) && c.type === 'BOT',
      ) || conversations.find((c) => c.type === 'BOT'),
    [conversations, requested, activeBotConversationId],
  )
  const [input, setInput] = useState('')
  const [selectedTopic, setSelectedTopic] = useState(null)
  const bodyRef = useRef(null)
  const messageCount = conversation?.messages?.length ?? 0

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
  }, [messageCount])

  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const send = (text) => {
    const question = (text ?? input).trim()
    if (!question || !conversation || sendingRef.current) return
    sendingRef.current = true
    setSending(true)
    setInput('')
    Promise.resolve()
      .then(() => sendBotMessage(conversation.id, question))
      .catch((error) => alert(error.message))
      .finally(() => {
        sendingRef.current = false
        setSending(false)
      })
  }
  // 한글 조합 중 Enter는 글자 확정용이다. 이때 전송하면 '환불' 다음에 '불'이 한 번 더 전송된다.
  const blockComposingEnter = (event) => {
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229))
      event.preventDefault()
  }
  const chooseTopic = (topic) => {
    setSelectedTopic(topic.id)
    send(topic.prompt)
  }
  const connect = async () => {
    if (!session.loggedIn) {
      navigate('/login')
      return
    }
    try {
      const id = await escalateToHuman(conversation?.id)
      navigate(`/inquiries/${id}/chat`)
    } catch (error) {
      alert(error.message)
    }
  }
  const selected = CHATBOT_TOPICS.find((topic) => topic.id === selectedTopic)
  const questions = selected?.questions ?? popularQuestions

  return (
    <UserPageShell compact>
      <PageTitle
        title="AI 챗봇 상담"
        description="질문의 의도와 내 이용 상태를 바탕으로 필요한 내용을 안내합니다."
        action={
          <Link className="secondary-btn" to="/mypage/chat-history">
            <History size={16} />
            상담 내역
          </Link>
        }
      />
      <div className="chat-layout content-card">
        <header className="chat-head">
          <div>
            <span className="chat-bot-avatar">
              <Bot size={22} />
            </span>
            <div>
              <strong>다모임 AI 도우미</strong>
              <p>
                <span className="chat-online-dot" />
                24시간 이용 가능
              </p>
            </div>
          </div>
          <button type="button" className="chat-human-link" onClick={connect}>
            <Headphones size={16} />
            학생회 연결
          </button>
        </header>

        <section className="chat-guide" aria-labelledby="chat-guide-title">
          <div className="chat-guide__title">
            <span>
              <Sparkles size={17} />
            </span>
            <div>
              <h2 id="chat-guide-title">무엇을 도와드릴까요?</h2>
              <p>항목을 선택하면 자주 묻는 내용부터 안내해 드려요.</p>
            </div>
          </div>
          <div className="chat-topic-grid">
            {CHATBOT_TOPICS.map((topic) => {
              const Icon = topicIcons[topic.id]
              return (
                <button
                  type="button"
                  className={`chat-topic-card${selectedTopic === topic.id ? ' is-selected' : ''}`}
                  aria-pressed={selectedTopic === topic.id}
                  onClick={() => chooseTopic(topic)}
                  key={topic.id}
                >
                  <span>
                    <Icon size={19} />
                  </span>
                  <div>
                    <strong>{topic.title}</strong>
                    <small>{topic.description}</small>
                  </div>
                  <ArrowRight size={15} />
                </button>
              )
            })}
          </div>
        </section>

        <div className="chat-body" ref={bodyRef} aria-live="polite">
          {conversation?.messages.map((message) => (
            <div className={`chat-message chat-message--${message.role}`} key={message.id}>
              <span>
                {message.role === 'assistant' ? <Bot size={17} /> : <UserRound size={17} />}
              </span>
              <div className="chat-message__content">
                {message.role === 'assistant' && message.topic && message.topic !== 'welcome' && (
                  <small className="chat-answer-kind">AI 맞춤 안내</small>
                )}
                {message.title && <strong className="chat-answer-title">{message.title}</strong>}
                <p>{message.text}</p>
                {message.choices?.length > 0 && message.id === conversation.messages.at(-1)?.id && (
                  <div className="escalation-actions">
                    {message.choices.map((choice) => (
                      <button
                        type="button"
                        key={choice}
                        disabled={sending}
                        onClick={() => send(choice)}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                )}
                {message.action && (
                  <Link className="chat-answer-link" to={message.action.to}>
                    {message.action.label}
                    <ArrowRight size={14} />
                  </Link>
                )}
                {message.escalationOffer && (
                  <div className="escalation-actions">
                    <button type="button" onClick={connect}>
                      <Headphones size={14} />
                      학생회 연결하기 <ArrowRight size={13} />
                    </button>
                    <button type="button" onClick={() => setSelectedTopic(null)}>
                      도움말 메뉴 보기
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="chat-quick-area">
          <div className="chat-quick-head">
            <strong>
              {selected ? `${selected.title} 자주 묻는 질문` : '이런 질문을 해보세요'}
            </strong>
            {selected && (
              <button type="button" onClick={() => setSelectedTopic(null)}>
                전체 질문 보기
              </button>
            )}
          </div>
          <div className="chat-suggestions">
            {questions.map((question) => (
              <button type="button" key={question} onClick={() => send(question)}>
                {question}
              </button>
            ))}
          </div>
        </div>
        <form
          className="chat-input"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <input
            aria-label="챗봇 질문"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={blockComposingEnter}
            placeholder="예: MT 결제 완료됐는지 알려줘"
          />
          <button type="submit" aria-label="질문 보내기" disabled={!input.trim() || sending}>
            <Send size={18} />
          </button>
        </form>
        <p className="chat-disclaimer">
          답변은 다모임에 등록된 일정과 내 이용 상태를 기준으로 제공됩니다.
        </p>
      </div>
    </UserPageShell>
  )
}
