import { useState } from 'react'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
export default function ProfileEditPage() {
  const { session, updateProfile } = useAppState()
  const user = session.user
  const [form, setForm] = useState({
      name: user.name,
      phone: user.phone,
      major: user.major,
      grade: user.grade,
    }),
    [saved, setSaved] = useState(false),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false)
  const save = async () => {
    setLoading(true)
    setError('')
    try {
      await updateProfile(form)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <UserPageShell compact>
      <PageTitle title="개인정보 수정" backTo="/mypage" />
      <section className="content-card">
        <div className="content-card__body" style={{ paddingTop: 24 }}>
          <div className="form-grid">
            <div className="form-field">
              <label>이름</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>학번</label>
              <input value={user.studentId} disabled />
            </div>
            <div className="form-field form-field--full">
              <label>학교 이메일</label>
              <input value={user.email} disabled />
              <span className="helper-text">
                <StatusBadge tone={user.identityVerified ? 'blue' : 'gray'}>
                  {user.identityVerified ? '인증완료' : '미인증'}
                </StatusBadge>
              </span>
            </div>
            <div className="form-field">
              <label>전화번호</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>학과</label>
              <input
                value={form.major ?? ''}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>학년</label>
              <select
                value={form.grade ?? ''}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
              >
                <option value="">선택 안 함</option>
                {['1학년', '2학년', '3학년', '4학년'].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 20,
            }}
          >
            {error && <span className="red-highlight">{error}</span>}
            {saved && <span className="success-highlight">저장되었습니다.</span>}
            <button className="primary-btn" onClick={save} disabled={loading}>
              {loading ? '저장 중...' : '변경사항 저장'}
            </button>
          </div>
        </div>
      </section>
    </UserPageShell>
  )
}
