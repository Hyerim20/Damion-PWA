import { useMemo, useState } from 'react'
import { Headphones, Send, UserRound, ShieldCheck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './ChatbotPage.css'

export default function StudentCouncilChatPage(){
  const {conversationId}=useParams(); const navigate=useNavigate(); const {conversations,sendHumanMessage}=useAppState(); const [input,setInput]=useState('')
  const conversation=useMemo(()=>conversations.find(c=>c.id===conversationId),[conversations,conversationId])
  if(!conversation)return <UserPageShell compact><PageTitle title="학생회 상담" backTo="/mypage/chat-history"/><section className="content-card"><div className="content-card__body">상담을 찾을 수 없습니다. <Link to="/chatbot">AI 챗봇으로 돌아가기</Link></div></section></UserPageShell>
  const send=()=>{const q=input.trim();if(!q)return;sendHumanMessage(conversation.id,q);setInput('')}
  return <UserPageShell compact><PageTitle title="학생회 상담" description="AI 상담에서 해결되지 않은 내용을 학생회 담당자와 이어서 상담합니다." backTo="/chatbot" action={<Link className="secondary-btn" to="/mypage/chat-history">상담 내역</Link>}/><div className="chat-layout content-card"><div className="chat-head"><div><span className="chat-bot-avatar"><Headphones size={22}/></span><div><strong>학생회 상담</strong><p>상담 상태 · 진행 중</p></div></div><span className="human-chat-secure"><ShieldCheck size={15}/> 학생회 연결</span></div><div className="chat-body">{conversation.messages.map(m=><div className={`chat-message chat-message--${m.role}`} key={m.id}><span>{m.role==='council'?<Headphones size={17}/>:m.role==='user'?<UserRound size={17}/>:<ShieldCheck size={17}/>}</span><p>{m.text}</p></div>)}</div><div className="chat-input"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="학생회에 메시지를 입력하세요..."/><button onClick={send}><Send size={18}/></button></div></div></UserPageShell>
}
