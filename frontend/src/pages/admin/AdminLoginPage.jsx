import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { getJson } from '../../api/http'
import '../user/AuthPages.css'
import './AdminPages.css'
export default function AdminLoginPage() {
  const { login } = useAppState()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false)
  useEffect(() => {
    getJson('/auth/providers')
      .then((x) => {
        if (x.demoAccounts) {
          setEmail('admin@seoultech.ac.kr')
          setPassword('admin1234')
        }
      })
      .catch(() => {})
  }, [])
  const submit = async (e) => {
    e?.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = await login({ email, password })
      if (user.role !== 'ADMIN') throw new Error('관리자 계정이 아닙니다.')
      nav(loc.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="admin-login-screen">
      <form className="auth-card content-card" onSubmit={submit}>
        <img src="/assets/home/logo.png" alt="다모임" />
        <ShieldCheck size={28} style={{ margin: '0 auto', color: '#1769e0' }} />
        <h1>다모임 관리자 로그인</h1>
        <p>개발용 기본 관리자 계정이 입력되어 있습니다.</p>
        <div className="form-field">
          <label>관리자 이메일</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-field">
          <label>비밀번호</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="admin-error-message">{error}</p>}
        <button className="primary-btn wide-btn" disabled={loading}>
          {loading ? '로그인 중...' : '관리자 로그인'}
        </button>
      </form>
    </div>
  )
}
