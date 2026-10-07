import { Navigate, useLocation } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'
export default function RequireUser({children}){
  const{session,authLoading}=useAppState();const location=useLocation()
  if(authLoading)return <div style={{minHeight:'55vh',display:'grid',placeItems:'center',fontWeight:800}}>로그인 상태를 확인하는 중입니다.</div>
  if(!session.loggedIn)return <Navigate to="/login" replace state={{from:location.pathname+location.search}}/>
  return children
}
