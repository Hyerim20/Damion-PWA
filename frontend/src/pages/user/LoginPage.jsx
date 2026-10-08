import { API_BASE,getJson } from '../../api/http'
import { useEffect,useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './AuthPages.css'
export default function LoginPage(){
  const[kakao,setKakao]=useState(false)
  const location=useLocation();const returnTo=location.state?.from;const {login}=useAppState();const navigate=useNavigate();const[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  useEffect(()=>{getJson('/auth/providers').then(x=>{setKakao(x.kakao);if(x.demoAccounts){setEmail('damoim@seoultech.ac.kr');setPassword('damoim1234')}}).catch(()=>{})},[])
  const submit=async e=>{e?.preventDefault();setLoading(true);setError('');try{await login({email,password});navigate(typeof returnTo==='string'&&returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:'/',{replace:true})}catch(err){setError(err.message)}finally{setLoading(false)}}
  const safeReturn=typeof returnTo==='string'&&returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:'/'
  const startKakao=()=>{sessionStorage.setItem('damoim.oauth.returnTo',safeReturn);window.location.href=API_BASE+'/auth/kakao/start'}
  return <UserPageShell loggedIn={false} compact><form className="auth-card content-card" onSubmit={submit}><img src="/assets/home/logo.png" alt="다모임"/><h1>다모임 로그인</h1><p>학생회 이벤트와 회비 서비스를 한 곳에서 이용하세요.</p>{safeReturn.startsWith('/chatbot')&&<p className="auth-login-notice">AI 챗봇은 로그인 후 이용할 수 있어요.</p>}<button type="button" className="kakao-btn" disabled={!kakao} onClick={startKakao}>{kakao?'카카오로 로그인':'카카오 로그인 준비 중'}</button><div className="auth-divider"><span>또는 학교 이메일</span></div><div className="form-field"><label>학교 이메일</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="example@seoultech.ac.kr"/></div><div className="form-field"><label>비밀번호</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="비밀번호를 입력하세요"/></div>{error&&<p className="auth-error">{error}</p>}<label className="auth-remember"><input type="checkbox" defaultChecked/>로그인 상태 유지</label><button className="primary-btn wide-btn" disabled={loading}><LogIn size={17}/>{loading?'로그인 중...':'이메일로 로그인'}</button><div className="auth-links"><Link to="/signup">이메일 회원가입</Link><span>·</span><Link to="/password-reset">비밀번호 찾기</Link></div></form></UserPageShell>
}
