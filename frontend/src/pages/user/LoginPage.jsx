import { API_BASE,getJson } from '../../api/http'
import { useEffect,useState } from 'react'
import { useLocation } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import './UserPages.css'
import './AuthPages.css'
export default function LoginPage(){
  const[kakao,setKakao]=useState(false)
  const location=useLocation();const returnTo=location.state?.from
  useEffect(()=>{getJson('/auth/providers').then(x=>setKakao(x.kakao)).catch(()=>{})},[])
  const safeReturn=typeof returnTo==='string'&&returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:'/'
  const startKakao=()=>{sessionStorage.setItem('damoim.oauth.returnTo',safeReturn);window.location.href=API_BASE+'/auth/kakao/start'}
  return <UserPageShell loggedIn={false} compact><section className="auth-card content-card"><img src="/assets/home/logo.png" alt="다모임"/><h1>다모임 로그인</h1><p>카카오로 간편하게 시작하고, 최초 한 번만 학생 명단 인증을 진행합니다.</p>{safeReturn.startsWith('/chatbot')&&<p className="auth-login-notice">AI 챗봇은 로그인 후 이용할 수 있어요.</p>}<button type="button" className="kakao-btn" disabled={!kakao} onClick={startKakao}>{kakao?'카카오로 로그인':'카카오 로그인 준비 중'}</button><p className="kakao-login-help">기존 이메일 회원도 학생 명단이 일치하면 같은 계정에 자동으로 연결됩니다.</p></section></UserPageShell>
}
