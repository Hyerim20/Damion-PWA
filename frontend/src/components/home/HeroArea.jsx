import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRef, useState } from 'react'
import './HeroArea.css'

const slides = [
  {
    eyebrow: '2026학년도 2학기 학생회 주요 설문',
    accent: '개강파티',
    title: '수요조사',
    description: '여러분의 의견이 더 좋은 행사를 만듭니다!',
    to: '/surveys/1',
    image: '/assets/home/hero-clipboard.png',
    visualClass: 'hero-visual--clipboard',
  },
  {
    eyebrow: '학생회 주요 행사 사전 조사',
    accent: 'MT',
    title: '위치 투표',
    description: '함께 떠나고 싶은 MT 장소를 선택해주세요.',
    to: '/surveys/2',
    image: '/assets/home/survey-map.png',
    visualClass: 'hero-visual--map',
  },
  {
    eyebrow: '학생회 굿즈 제작 설문',
    accent: '과잠',
    title: '디자인 투표',
    description: '여러분이 원하는 과잠 디자인을 선택해주세요.',
    to: '/surveys/3',
    image: '/assets/home/survey-jacket.png',
    visualClass: 'hero-visual--jacket',
  },
  {
    eyebrow: '학생회 운영 안내',
    accent: '다모임',
    title: '투명한 학생회',
    description: '학생회비 사용 내역과 주요 일정을 한 곳에서 확인하세요.',
    to: '/spending',
    image: '/assets/home/seoultech-blocks.png',
    visualClass: 'hero-visual--blocks',
  },
]

export default function HeroArea() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  const move = (delta) => setIndex((v) => (v + delta + slides.length) % slides.length)
  // 모바일은 화살표가 숨겨지므로 좌우로 밀어서 넘긴다 (세로 스크롤과 구분하려고 가로 이동이 더 클 때만)
  const touchStart = useRef(null)
  const onTouchStart = (e) => {
    const t = e.touches[0]
    touchStart.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchEnd = (e) => {
    if (!touchStart.current) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStart.current.x
    const dy = t.clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }

  return (
    <div className="hero-grid">
      <section className="hero-main" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button
          className="hero-arrow hero-arrow--left"
          onClick={() => move(-1)}
          aria-label="이전 배너"
        >
          <ChevronLeft size={21} />
        </button>
        <div className="hero-main__copy">
          <span>{slide.eyebrow}</span>
          <h1>
            <b>{slide.accent}</b> {slide.title}
          </h1>
          <p>{slide.description}</p>
          <Link to={slide.to} className="hero-cta">
            지금 참여하기 <ChevronRight size={17} />
          </Link>
        </div>
        <img
          key={slide.image}
          className={`hero-visual ${slide.visualClass}`}
          src={slide.image}
          alt={`${slide.accent} ${slide.title}`}
        />
        <div className="hero-confetti" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <button
          className="hero-arrow hero-arrow--right"
          onClick={() => move(1)}
          aria-label="다음 배너"
        >
          <ChevronRight size={21} />
        </button>
        <div className="hero-dots" aria-label="배너 선택">
          {slides.map((_, i) => (
            <button
              key={i}
              className={i === index ? 'active' : ''}
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}번째 배너`}
            />
          ))}
        </div>
      </section>

      <aside className="survey-stack">
        <Link to="/surveys/2" className="home-survey-card home-survey-card--red">
          <div className="home-survey-card__copy">
            <span>설문 진행 중</span>
            <h3 style={{ color: '#ffffff' }}>MT 위치 투표</h3>
            <p>어디로 떠날까요?</p>
          </div>
          <img
            className="home-survey-card__visual home-survey-card__visual--map"
            src="/assets/home/survey-map.png"
            alt="산과 위치 핀"
          />
          <span className="home-survey-card__arrow">
            <ChevronRight size={17} />
          </span>
        </Link>
        <Link to="/surveys/3" className="home-survey-card home-survey-card--navy">
          <div className="home-survey-card__copy">
            <span>설문 진행 중</span>
            <h3 style={{ color: '#ffffff' }}>과잠 디자인 투표</h3>
            <p>여러분의 선택을 기다립니다</p>
          </div>
          <img
            className="home-survey-card__visual home-survey-card__visual--jacket"
            src="/assets/home/survey-jacket.png"
            alt="서울과기대 과잠"
          />
          <span className="home-survey-card__arrow">
            <ChevronRight size={17} />
          </span>
        </Link>
      </aside>
    </div>
  )
}
