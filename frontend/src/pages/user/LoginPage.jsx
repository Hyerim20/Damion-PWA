import { API_BASE,getJson,postJson } from '../../api/http'
import { useEffect,useState } from 'react'
import { useLocation } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import './UserPages.css'
import './AuthPages.css'
export default function LoginPage(){
  const[provider,setProvider]=useState({kakao:false,kakaoTalk:false,javascriptKey:''}),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const location=useLocation();const returnTo=location.state?.from
  useEffect(()=>{getJson('/auth/providers').then(setProvider).catch(()=>setError('로그인 설정을 불러오지 못했습니다.'))},[])
  const safeReturn=typeof returnTo==='string'&&returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:'/'
  const startKakao=async()=>{
    sessionStorage.setItem('damoim.oauth.returnTo',safeReturn);setBusy(true);setError('')
    try{
      if(provider.kakaoTalk&&provider.javascriptKey&&window.Kakao){
        const prepared=await postJson('/auth/kakao/prepare',{})
        if(!window.Kakao.isInitialized())window.Kakao.init(provider.javascriptKey)
        window.Kakao.Auth.authorize({redirectUri:prepared.redirectUri,state:prepared.state,throughTalk:true,prompt:'login'})
        return
      }
      window.location.href=API_BASE+'/auth/kakao/start'
    }catch(e){setError(e.message);setBusy(false)}
  }
  return <UserPageShell loggedIn={false} compact><section className="auth-card content-card"><img src="/assets/home/logo.png" alt="다모임"/><h1>다모임 로그인</h1><p>카카오 계정으로 로그인하고, 최초 한 번만 학생 정보를 확인합니다.</p>{safeReturn.startsWith('/chatbot')&&<p className="auth-login-notice">AI 챗봇은 로그인 후 이용할 수 있어요.</p>}{error&&<p className="auth-error">{error}</p>}<button type="button" className="kakao-btn" disabled={!provider.kakao||busy} onClick={startKakao}>{busy?'카카오 연결 중...':provider.kakao?'카카오 로그인':'카카오 로그인 준비 중'}</button><p className="kakao-login-help">로그인할 때 카카오 계정 확인 화면을 거치며, 처음 가입할 때 학번과 학년 등 학생 정보를 확인합니다.</p></section></UserPageShell>
}
