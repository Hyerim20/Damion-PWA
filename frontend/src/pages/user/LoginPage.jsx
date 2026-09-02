import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './AuthPages.css'
export default function LoginPage(){
  const {login}=useAppState();const navigate=useNavigate();const submit=()=>{login();navigate('/')}
  return <UserPageShell loggedIn={false} compact><div className="auth-card content-card"><img src="/assets/home/logo.png" alt="다모임"/><h1>다모임 로그인</h1><p>학생회 이벤트와 회비 서비스를 한 곳에서 이용하세요.</p><div className="form-field"><label>학교 이메일</label><input defaultValue="damoim@seoultech.ac.kr" placeholder="example@seoultech.ac.kr"/></div><div className="form-field"><label>비밀번호</label><input type="password" defaultValue="damoim1234" placeholder="비밀번호를 입력하세요"/></div><label className="auth-remember"><input type="checkbox" defaultChecked/>로그인 상태 유지</label><button className="primary-btn wide-btn" onClick={submit}><LogIn size={17}/>로그인</button><button className="kakao-btn" onClick={submit}>카카오로 시작하기</button><div className="auth-links"><Link to="/signup">회원가입</Link><span>·</span><Link to="/password-reset">비밀번호 찾기</Link></div></div></UserPageShell>
}
