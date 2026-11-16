import QuickLinks from './QuickLinks'
import './HomeIntro.css'

export default function HomeIntro() {
  return (
    <div className="home-intro">
      <div className="home-intro__top">
        <div className="home-intro__copy">
          <h2>
            다모임에서 학생회를 더 <em className="blue">투명하게</em>,<br />
            우리의 학교생활을 더 <em className="red">중요롭게</em>
          </h2>
          <p>
            행사 신청부터 회비 납부, 사용 내역 확인까지
            <br />
            모든 정보를 한 곳에서 쉽고 투명하게 확인하세요.
          </p>
        </div>
        <img
          className="home-intro__blocks"
          src="/assets/home/seoultech-blocks.png"
          alt="서울과학기술대학교 3D 오브젝트"
        />
      </div>
      <QuickLinks />
    </div>
  )
}
