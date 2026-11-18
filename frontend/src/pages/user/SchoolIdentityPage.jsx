import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { postJson, tokenStore } from '../../api/http'
import { useAppState } from '../../state/AppStateContext'
export default function SchoolIdentityPage() {
  const { session, refreshMe, logout } = useAppState()
  const kakaoName = session.user?.name === '카카오 사용자' ? '' : (session.user?.name ?? '')
  const [form, setForm] = useState({
      name: kakaoName,
      studentId: '',
      phone: '',
      major: '',
      grade: '',
    }),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const perform = async (fn) => {
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setMessage(e.message)
    } finally {
      setBusy(false)
    }
  }
  const finishPath = () => {
    const saved = sessionStorage.getItem('damoim.oauth.returnTo') ?? location.state?.from
    sessionStorage.removeItem('damoim.oauth.returnTo')
    return saved?.startsWith('/') && !saved.startsWith('//') ? saved : '/mypage'
  }
  const requiredReady = form.name.trim() && form.studentId.trim() && form.phone.trim()
  const submit = () =>
    perform(async () => {
      const data = await postJson('/users/school-identity', form, true)
      tokenStore.set(data)
      await refreshMe()
      navigate(finishPath(), { replace: true })
    })
  const fields = {
    name: '이름',
    studentId: '학번',
    phone: '전화번호',
    major: '학과',
    grade: '학년',
  }
  return (
    <div className="identity-modal-page">
      <div className="identity-modal-backdrop" />
      <section className="auth-card content-card identity-modal">
        <span className="identity-step">최초 1회 학생 확인</span>
        <h1>학생 명단 자동 인증</h1>
        <p>카카오에서 제공된 이름은 자동으로 입력됩니다. 학번·학년 등 학생 정보를 확인해 주세요.</p>
        <div className="auth-login-notice">
          관리자 승인을 기다릴 필요 없이 학번·이름·전화번호가 일치하면 바로 인증됩니다.
        </div>
        <button
          type="button"
          className="secondary-btn wide-btn"
          disabled={busy}
          onClick={async () => {
            await logout()
            navigate('/login', { replace: true })
          }}
        >
          현재 계정에서 나가기 · 다른 계정으로 로그인
        </button>
        {Object.entries(fields).map(([key, label]) => (
          <label className="form-field" key={key}>
            {label}
            {['major', 'grade'].includes(key) && <small>선택</small>}
            {key === 'grade' ? (
              <select
                value={form.grade}
                onChange={(event) => setForm({ ...form, grade: event.target.value })}
              >
                <option value="">선택 안 함</option>
                {['1학년', '2학년', '3학년', '4학년'].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                placeholder={key === 'phone' ? '010-0000-0000' : ''}
              />
            )}
          </label>
        ))}
        {message && (
          <p className="auth-error" role="status">
            {message}
          </p>
        )}
        <button className="primary-btn wide-btn" disabled={busy || !requiredReady} onClick={submit}>
          {busy ? '명단 확인 중...' : '명단 확인하고 시작하기'}
        </button>
      </section>
    </div>
  )
}
