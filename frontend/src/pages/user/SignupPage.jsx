import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './AuthPages.css'
export default function SignupPage() {
  const { sendEmailCode, verifyEmailCode, signup } = useAppState()
  const nav = useNavigate()
  const [form, setForm] = useState({
      name: '',
      studentId: '',
      email: '',
      phone: '',
      major: '컴퓨터공학과',
      grade: '3학년',
      password: '',
      password2: '',
    }),
    [code, setCode] = useState(''),
    [verified, setVerified] = useState(false),
    [devCode, setDevCode] = useState(''),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false)
  const f = (k, v) => setForm((x) => ({ ...x, [k]: v }))
  const send = async () => {
    setError('')
    try {
      const r = await sendEmailCode(form.email)
      setDevCode(r.devCode || '')
    } catch (e) {
      setError(e.message)
    }
  }
  const verify = async () => {
    setError('')
    try {
      await verifyEmailCode(form.email, code)
      setVerified(true)
    } catch (e) {
      setError(e.message)
    }
  }
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!verified) return setError('학교 이메일 인증을 먼저 완료해 주세요.')
    if (form.password !== form.password2) return setError('비밀번호 확인이 일치하지 않습니다.')
    setLoading(true)
    try {
      await signup({
        email: form.email,
        password: form.password,
        name: form.name,
        studentId: form.studentId,
        phone: form.phone,
        major: form.major,
        grade: form.grade,
      })
      nav('/')
    } catch (e2) {
      setError(e2.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <UserPageShell loggedIn={false} compact>
      <PageTitle
        title="회원가입"
        description="이벤트 신청에 필요한 정보는 가입할 때 한 번만 입력합니다."
        backTo="/login"
      />
      <form className="content-card signup-card" onSubmit={submit}>
        <div className="content-card__body">
          <div className="form-grid">
            <div className="form-field">
              <label>이름 *</label>
              <input value={form.name} onChange={(e) => f('name', e.target.value)} required />
            </div>
            <div className="form-field">
              <label>학번 *</label>
              <input
                value={form.studentId}
                onChange={(e) => f('studentId', e.target.value)}
                required
              />
            </div>
            <div className="form-field form-field--full">
              <label>학교 이메일 *</label>
              <div className="inline-form">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    f('email', e.target.value)
                    setVerified(false)
                  }}
                  required
                />
                <button type="button" className="secondary-btn" onClick={send}>
                  인증번호 전송
                </button>
              </div>
              {devCode && (
                <span className="helper-text">
                  개발 모드 인증번호: <b>{devCode}</b> · SMTP 연결 후에는 표시되지 않습니다.
                </span>
              )}
            </div>
            <div className="form-field form-field--full">
              <label>인증번호</label>
              <div className="inline-form">
                <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} />
                <button type="button" className="secondary-btn" onClick={verify}>
                  {verified ? '인증완료' : '인증 확인'}
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>전화번호 *</label>
              <input value={form.phone} onChange={(e) => f('phone', e.target.value)} required />
            </div>
            <div className="form-field">
              <label>학과</label>
              <input value={form.major} onChange={(e) => f('major', e.target.value)} />
            </div>
            <div className="form-field">
              <label>학년</label>
              <select value={form.grade} onChange={(e) => f('grade', e.target.value)}>
                {['1학년', '2학년', '3학년', '4학년'].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>비밀번호 *</label>
              <input
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) => f('password', e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>비밀번호 확인 *</label>
              <input
                type="password"
                value={form.password2}
                onChange={(e) => f('password2', e.target.value)}
                required
              />
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <div className="signup-agreements">
            <label>
              <input type="checkbox" required />
              서비스 이용약관에 동의합니다.
            </label>
            <label>
              <input type="checkbox" required />
              개인정보 수집 및 이용에 동의합니다.
            </label>
          </div>
          <button className="primary-btn wide-btn" disabled={loading}>
            {loading ? '가입 중...' : '가입 완료'}
          </button>
        </div>
      </form>
    </UserPageShell>
  )
}
