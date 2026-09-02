import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
export default function InquiryFormPage(){
  const {activeBotConversationId,escalateToHuman,sendHumanMessage}=useAppState(); const navigate=useNavigate(); const [content,setContent]=useState('')
  const submit=()=>{const id=escalateToHuman(activeBotConversationId);if(content.trim())sendHumanMessage(id,content.trim());navigate(`/inquiries/${id}/chat`)}
  return <UserPageShell compact><PageTitle title="학생회 문의" description="AI 챗봇으로 해결되지 않은 내용을 학생회에 직접 문의할 수 있습니다." backTo="/chatbot"/><section className="content-card"><div className="content-card__body" style={{paddingTop:24}}><div className="form-grid"><div className="form-field form-field--full"><label>문의 유형</label><select><option>이벤트 신청</option><option>회비 인증</option><option>결제·환불</option><option>기타</option></select></div><div className="form-field form-field--full"><label>내용</label><textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="문의 내용을 자세히 입력해 주세요."/></div></div><div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:18}}><Link className="secondary-btn" to="/chatbot">취소</Link><button className="primary-btn" onClick={submit}>학생회 연결</button></div></div></section></UserPageShell>
}
