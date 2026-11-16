import { Navigate, useLocation } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'
export default function RequireAdmin({ children }) {
  const { session, authLoading } = useAppState()
  const location = useLocation()
  if (authLoading)
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 800 }}>
        관리자 권한을 확인하는 중입니다.
      </div>
    )
  if (!session.loggedIn || session.user?.role !== 'ADMIN')
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return children
}
