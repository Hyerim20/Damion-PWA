import { useMemo, useState } from 'react'
import { Bot, Send, UserRound, History, Headphones, ArrowRight } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './ChatbotPage.css'
const suggestions=['학생회비 납부 방법','신청 취소는 어떻게 하나요?','MT 환불 금액 알려줘','이벤트 일정 변경 확인']
export default function ChatbotPage(){
  const {session,conversations,activeBotConversationId,sendBotMessage,escalateToHuman}=useAppState()
  const [params]=useSearchParams(); const navigate=useNavigate(); const requested=params.get('conversation')
  const conversation=useMemo(()=>conversations.find(c=>c.id===(requested||activeBotConversationId)&&c.type==='BOT')||conversations.find(c=>c.type==='BOT'),[conversations,requested,activeBotConversationId])
  const [input,setInput]=useState('')
  const send=text=>{const q=(text??input).trim();if(!q||!conversation)return;sendBotMessage(conversation.id,q);setInput('')}
  const connect=async()=>{if(!session.loggedIn){navigate('/login');return}try{const id=await escalateToHuman(conversation.id);navigate(`/inquiries/${id}/chat`)}catch(e){alert(e.message)}}
  return <UserPageShell compact><PageTitle title="AI 챗봇 상담" description="등록된 Rule과 사용자 상태를 근거로 안내합니다." action={<Link className="secondary-btn" to="/mypage/chat-history"><History size={16}/>상담 내역</Link>}/><div className="chat-layout content-card"><div className="chat-head"><div><span className="chat-bot-avatar"><Bot size={22}/></span><div><strong>다모임 AI 챗봇</strong><p>궁금한 내용을 물어보세요.</p></div></div><button className="chat-human-link" onClick={connect}><Headphones size={16}/>학생회 연결</button></div><div className="chat-body">{conversation?.messages.map(m=><div className={`chat-message chat-message--${m.role}`} key={m.id}><span>{m.role==='assistant'?<Bot size={17}/>:<UserRound size={17}/>}</span><div><p>{m.text}</p>{m.escalationOffer&&<div className="escalation-actions"><button onClick={connect}><Headphones size={14}/>학생회 연결하기 <ArrowRight size={13}/></button><button onClick={()=>send('괜찮아요. 다른 질문을 할게요.')}>괜찮아요</button></div>}</div></div>)}</div><div className="chat-suggestions">{suggestions.map(s=><button key={s} onClick={()=>send(s)}>{s}</button>)}</div><div className="chat-input"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="메시지를 입력하세요..."/><button onClick={()=>send()}><Send size={18}/></button></div></div></UserPageShell>
}
