import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserHeader from '../../components/layout/UserHeader'
import MobileBottomNav from '../../components/layout/MobileBottomNav'
import './PlaceholderPage.css'

export default function PlaceholderPage({ title, description }) {
  return (
    <>
      <UserHeader />
      <main className="page-container placeholder">
        <Link to="/" className="back">
          <ArrowLeft size={18} /> 홈으로
        </Link>
        <section>
          <span>다모임</span>
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="placeholder-box">
            이 Route는 처음부터 연결해 두었습니다.
            <br />
            다음 개발 단계에서 현재 공통 디자인 시스템을 그대로 사용해 실제 기능을 채우면 됩니다.
          </div>
        </section>
      </main>
      <MobileBottomNav />
    </>
  )
}
