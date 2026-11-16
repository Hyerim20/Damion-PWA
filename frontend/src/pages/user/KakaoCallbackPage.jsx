import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { postJson, tokenStore } from '../../api/http'
import { useAppState } from '../../state/AppStateContext'
const exchanges = new Map()
export default function KakaoCallbackPage() {
  const navigate = useNavigate()
  const { refreshMe } = useAppState()
  const [error, setError] = useState('')
  useEffect(() => {
    const ticket = new URLSearchParams(window.location.hash.slice(1)).get('ticket')
    if (!ticket) {
      setError('로그인 정보가 없습니다. 다시 시도해 주세요.')
      return
    }
    if (!exchanges.has(ticket)) exchanges.set(ticket, postJson('/auth/kakao/exchange', { ticket }))
    let active = true
    exchanges
      .get(ticket)
      .then(async (data) => {
        if (!active) return
        tokenStore.set(data)
        await refreshMe()
        const saved = sessionStorage.getItem('damoim.oauth.returnTo')
        const returnTo = saved?.startsWith('/') && !saved.startsWith('//') ? saved : '/mypage'
        if (data.user.identityVerified) sessionStorage.removeItem('damoim.oauth.returnTo')
        navigate(data.user.identityVerified ? returnTo : '/account/verify', { replace: true })
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
    return () => {
      active = false
    }
  }, [])
  return (
    <main className="auth-card content-card">
      <h1>카카오 로그인</h1>
      <p>{error || '로그인을 완료하고 있습니다…'}</p>
      {error && <Link to="/login">로그인으로 돌아가기</Link>}
    </main>
  )
}
