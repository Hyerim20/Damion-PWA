import { API_BASE, getJson, postJson } from '../../api/http'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './AuthPages.css'

export default function LoginPage() {
  const [provider, setProvider] = useState({ kakao: false, kakaoTalk: false, javascriptKey: '' })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [kakaoBusy, setKakaoBusy] = useState(false)
  const [error, setError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { login } = useAppState()
  const returnTo = location.state?.from
  const safeReturn =
    typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//')
      ? returnTo
      : '/'

  useEffect(() => {
    getJson('/auth/providers')
      .then(setProvider)
      .catch(() => setError('로그인 설정을 불러오지 못했습니다.'))
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail.endsWith('@seoultech.ac.kr')) {
      setError('서울과기대 학교 이메일(@seoultech.ac.kr)을 입력해 주세요.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const user = await login({ email: normalizedEmail, password })
      navigate(user?.role === 'ADMIN' ? '/admin' : safeReturn, { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  const startKakao = async () => {
    sessionStorage.setItem('damoim.oauth.returnTo', safeReturn)
    setKakaoBusy(true)
    setError('')
    try {
      if (provider.kakaoTalk && provider.javascriptKey && window.Kakao) {
        const prepared = await postJson('/auth/kakao/prepare', {})
        if (!window.Kakao.isInitialized()) window.Kakao.init(provider.javascriptKey)
        window.Kakao.Auth.authorize({
          redirectUri: prepared.redirectUri,
          state: prepared.state,
          throughTalk: true,
          prompt: 'login',
        })
        return
      }
      window.location.href = API_BASE + '/auth/kakao/start'
    } catch (kakaoError) {
      setError(kakaoError.message)
      setKakaoBusy(false)
    }
  }

  return (
    <UserPageShell loggedIn={false} compact>
      <form className="auth-card content-card login-card" onSubmit={submit}>
        <div className="login-brand">
          <img src="/assets/home/logo.png" alt="다모임" />
          <span>SEOULTECH STUDENT COUNCIL</span>
        </div>
        <h1>다모임 로그인</h1>
        <p>학교 이메일 인증을 완료한 계정으로 로그인하세요.</p>
        {safeReturn.startsWith('/chatbot') && (
          <p className="auth-login-notice">AI 챗봇은 로그인 후 이용할 수 있어요.</p>
        )}
        <div className="login-fields">
          <div className="form-field">
            <label>학교 이메일</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example@seoultech.ac.kr"
              required
            />
          </div>
          <div className="form-field">
            <label>비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="비밀번호를 입력하세요"
              required
            />
          </div>
        </div>
        {error && <p className="auth-error">{error}</p>}
        <button className="primary-btn wide-btn" disabled={loading || kakaoBusy}>
          <LogIn size={17} />
          {loading ? '로그인 중...' : '일반 로그인'}
        </button>
        <div className="auth-links">
          <Link to="/signup">학교 이메일 회원가입</Link>
          <span>·</span>
          <Link to="/password-reset">비밀번호 찾기</Link>
        </div>
        <div className="auth-divider">
          <span>간편 로그인</span>
        </div>
        <button
          type="button"
          className="kakao-btn"
          disabled={!provider.kakao || kakaoBusy}
          onClick={startKakao}
        >
          <span className="kakao-symbol">k</span>
          {kakaoBusy
            ? '카카오 연결 중...'
            : provider.kakao
              ? '카카오 로그인'
              : '카카오 로그인 준비 중'}
        </button>
        <p className="login-footnote">카카오 로그인 후 최초 1회 학생 정보를 확인합니다.</p>
      </form>
    </UserPageShell>
  )
}
