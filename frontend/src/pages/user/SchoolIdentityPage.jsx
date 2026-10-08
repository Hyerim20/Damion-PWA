import { useState } from 'react'
import { useLocation,useNavigate } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import { postJson,tokenStore } from '../../api/http'
import { useAppState } from '../../state/AppStateContext'
export default function SchoolIdentityPage(){
 const [form,setForm]=useState({name:'',studentId:'',phone:'',major:'',grade:''}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const {refreshMe}=useAppState();const navigate=useNavigate();const location=useLocation()
 const perform=async fn=>{setBusy(true);try{await fn()}catch(e){setMessage(e.message)}finally{setBusy(false)}}
 const finishPath=()=>{const saved=sessionStorage.getItem('damoim.oauth.returnTo')??location.state?.from;sessionStorage.removeItem('damoim.oauth.returnTo');return saved?.startsWith('/')&&!saved.startsWith('//')?saved:'/mypage'}
 const requiredReady=form.name.trim()&&form.studentId.trim()&&form.phone.trim()
 const submit=()=>perform(async()=>{
  const data=await postJson('/users/school-identity',form,true)
  tokenStore.set(data)
  await refreshMe()
  navigate(finishPath(),{replace:true})
 })
 const fields={name:'이름',studentId:'학번',phone:'전화번호',major:'학과',grade:'학년'}
 return <UserPageShell compact>
  <section className="auth-card content-card">
   <h1>학생 명단 자동 인증</h1>
   <p>최초 한 번만 입력하면 관리자 CSV 명단과 즉시 대조합니다. 다음부터는 카카오 로그인만으로 이용할 수 있어요.</p>
   <div className="auth-login-notice">관리자 승인을 기다릴 필요 없이 학번·이름·전화번호가 일치하면 바로 인증됩니다.</div>
   {Object.entries(fields).map(([key,label])=><label className="form-field" key={key}>
    {label}{['major','grade'].includes(key)&&<small>선택</small>}
    <input value={form[key]} onChange={event=>setForm({...form,[key]:event.target.value})} placeholder={key==='phone'?'010-0000-0000':''}/>
   </label>)}
   {message&&<p className="auth-error" role="status">{message}</p>}
   <button className="primary-btn wide-btn" disabled={busy||!requiredReady} onClick={submit}>{busy?'명단 확인 중...':'명단 확인하고 시작하기'}</button>
  </section>
 </UserPageShell>
}
