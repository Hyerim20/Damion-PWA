import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import './UserPages.css'
import './AuthPages.css'
export default function EmailVerifyPage() {
  return (
    <UserPageShell loggedIn={false} compact>
      <PageTitle
        title="학교 이메일 인증"
        description="서울과학기술대학교 이메일로 전송된 6자리 인증번호를 입력하세요."
        backTo="/signup"
      />
      <section className="auth-card content-card email-verify-card">
        <div className="verify-code">
          <input maxLength="1" />
          <input maxLength="1" />
          <input maxLength="1" />
          <input maxLength="1" />
          <input maxLength="1" />
          <input maxLength="1" />
        </div>
        <p>인증번호 유효시간 05:00</p>
        <Link className="primary-btn wide-btn" to="/signup">
          인증 확인
        </Link>
        <button className="text-btn">인증번호 다시 받기</button>
      </section>
    </UserPageShell>
  )
}
