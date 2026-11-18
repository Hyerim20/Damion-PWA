import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import './ResultPage.css'
import './UserPages.css'
export default function SurveyCompletePage() {
  return (
    <UserPageShell compact>
      <div className="result-card content-card">
        <CheckCircle2 className="result-card__success" size={64} />
        <h1>설문 응답이 제출되었습니다.</h1>
        <p>소중한 의견 감사합니다. 응답은 학생회 운영과 행사 기획에 반영됩니다.</p>
        <div className="result-card__buttons">
          <Link className="secondary-btn" to="/surveys">
            다른 설문 보기
          </Link>
          <Link className="primary-btn" to="/">
            홈으로
          </Link>
        </div>
      </div>
    </UserPageShell>
  )
}
