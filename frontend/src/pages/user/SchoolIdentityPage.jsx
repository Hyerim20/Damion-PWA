import { useState } from 'react'
import { useLocation,useNavigate } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import { postJson } from '../../api/http'
import { useAppState } from '../../state/AppStateContext'

export default function SchoolIdentityPage(){
  const [form,setForm]=useState({email:'',name:'',studentId:'',phone:'',major:'',grade:''})
  const [code,setCode]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const {refreshMe}=useAppState()
  const navigate=useNavigate()
  const location=useLocation()

  const perform=async action=>{
    setBusy(true)
    try{await action()}catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  const finishPath=()=>{
    const saved=sessionStorage.getItem('damoim.oauth.returnTo')??location.state?.from
    sessionStorage.removeItem('damoim.oauth.returnTo')
    return saved?.startsWith('/')&&!saved.startsWith('//')?saved:'/mypage'
  }

  return <UserPageShell compact><section className="auth-card content-card">
    <h1>학교 인증</h1>
    <p>카카오 로그인과 학교 인증은 별도입니다. 학교 이메일 인증을 마치면 이벤트를 신청할 수 있습니다.</p>
    {Object.entries({email:'학교 이메일',name:'이름',studentId:'학번',phone:'전화번호',major:'학과',grade:'학년'}).map(([key,label])=><label className="form-field" key={key}>{label}<input value={form[key]} onChange={event=>setForm({...form,[key]:event.target.value})}/></label>)}
    <button disabled={busy} onClick={()=>perform(async()=>{
      const data=await postJson('/auth/email/send-code',{email:form.email})
      setMessage(data.devCode?`개발용 인증번호: ${data.devCode}`:'이메일로 인증번호를 보냈습니다.')
    })}>인증번호 받기</button>
    <label className="form-field">인증번호<input value={code} onChange={event=>setCode(event.target.value)}/></label>
    <p role="status">{message}</p>
    <button className="primary-btn" disabled={busy} onClick={()=>perform(async()=>{
      await postJson('/auth/email/verify-code',{email:form.email,code})
      await postJson('/users/school-identity',form,true)
      await refreshMe()
      navigate(finishPath(),{replace:true})
    })}>인증 완료</button>
  </section></UserPageShell>
}
