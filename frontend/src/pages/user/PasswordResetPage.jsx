import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import './UserPages.css'
import './AuthPages.css'
export default function PasswordResetPage() {
  return (
    <UserPageShell loggedIn={false} compact>
      <section className="auth-card content-card">
        <h1>비밀번호 찾기</h1>
        <p>가입한 학교 이메일로 재설정 안내를 보내드립니다.</p>
        <div className="form-field">
          <label>학교 이메일</label>
          <input placeholder="example@seoultech.ac.kr" />
        </div>
        <button className="primary-btn wide-btn" style={{ marginTop: 16 }}>
          재설정 메일 보내기
        </button>
        <div className="auth-links">
          <Link to="/login">로그인으로 돌아가기</Link>
        </div>
      </section>
    </UserPageShell>
  )
}
