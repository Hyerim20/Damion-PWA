import { ArrowLeft, ArrowRight, ClipboardCheck, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import './HeroArea.css'

export default function HeroArea(){
  return (
    <div className="hero-grid">
      <section className="hero-main">
        <button className="hero-arrow hero-arrow--left"><ArrowLeft size={20}/></button>
        <div className="hero-main__copy">
          <span>2026학년도 2학기 학생회 주요 설문</span>
          <h1><b>개강파티</b> 수요조사</h1>
          <p>여러분의 의견이 더 좋은 행사를 만듭니다!</p>
          <Link to="/events" className="hero-cta">지금 참여하기 <ArrowRight size={18}/></Link>
          <div className="hero-dots"><i className="active"/><i/><i/><i/></div>
        </div>
        <div className="hero-visual"><ClipboardCheck size={160} strokeWidth={1.3}/></div>
        <button className="hero-arrow hero-arrow--right"><ArrowRight size={20}/></button>
      </section>

      <aside className="survey-stack">
        <Link to="/events" className="survey-card survey-card--red">
          <div><span>설문 진행 중</span><h3>MT 위치 투표</h3><p>어디로 떠날까요?</p></div><MapPin size={62}/><ArrowRight className="survey-card__arrow" size={18}/>
        </Link>
        <Link to="/events" className="survey-card survey-card--navy">
          <div><span>설문 진행 중</span><h3>과잠 디자인 투표</h3><p>여러분의 선택을 기다립니다</p></div><div className="jacket-shape">D</div><ArrowRight className="survey-card__arrow" size={18}/>
        </Link>
      </aside>
    </div>
  )
}
