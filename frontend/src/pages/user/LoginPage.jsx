import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './AuthPages.css'
export default function LoginPage(){
  const {login}=useAppState();const navigate=useNavigate();const[email,setEmail]=useState('damoim@seoultech.ac.kr'),[password,setPassword]=useState('damoim1234'),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  const submit=async e=>{e?.preventDefault();setLoading(true);setError('');try{await login({email,password});navigate('/')}catch(err){setError(err.message)}finally{setLoading(false)}}
  return <UserPageShell loggedIn={false} compact><form className="auth-card content-card" onSubmit={submit}><img src="/assets/home/logo.png" alt="다모임"/><h1>다모임 로그인</h1><p>학생회 이벤트와 회비 서비스를 한 곳에서 이용하세요.</p><div className="form-field"><label>학교 이메일</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="example@seoultech.ac.kr"/></div><div className="form-field"><label>비밀번호</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="비밀번호를 입력하세요"/></div>{error&&<p className="auth-error">{error}</p>}<label className="auth-remember"><input type="checkbox" defaultChecked/>로그인 상태 유지</label><button className="primary-btn wide-btn" disabled={loading}><LogIn size={17}/>{loading?'로그인 중...':'로그인'}</button><button type="button" className="kakao-btn" onClick={()=>setError('카카오 API 키를 연결하는 단계에서 활성화됩니다.')}>카카오로 시작하기</button><div className="auth-links"><Link to="/signup">회원가입</Link><span>·</span><Link to="/password-reset">비밀번호 찾기</Link></div></form></UserPageShell>
}
