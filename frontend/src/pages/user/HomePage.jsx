import { useEffect, useState } from 'react'
import UserHeader from '../../components/layout/UserHeader'
import MobileBottomNav from '../../components/layout/MobileBottomNav'
import HeroArea from '../../components/home/HeroArea'
import HomeIntro from '../../components/home/HomeIntro'
import MiniCalendar from '../../components/home/MiniCalendar'
import NoticeList from '../../components/home/NoticeList'
import EventCarousel from '../../components/home/EventCarousel'
import SectionCard from '../../components/common/SectionCard'
import { useAppState } from '../../state/AppStateContext'
import './HomePage.css'
const firstOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1)
export default function HomePage() {
  const now = new Date()
  const { events, notices, calendarItems, loadCalendarMonth } = useAppState()
  const [calendarMonth, setCalendarMonth] = useState(firstOfMonth(now))
  useEffect(() => {
    loadCalendarMonth(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1).catch(() => {})
  }, [calendarMonth.getFullYear(), calendarMonth.getMonth()])
  const calendar = calendarItems.filter((x) => {
    const d = new Date(x.startsAt)
    return (
      d.getFullYear() === calendarMonth.getFullYear() && d.getMonth() === calendarMonth.getMonth()
    )
  })
  return (
    <div className="home-page">
      <UserHeader />
      <main className="page-container home-main">
        <HeroArea />
        <div className="home-middle-grid">
          <section className="home-intro-card">
            <HomeIntro />
          </section>
          <SectionCard title="주요 일정 캘린더" actionTo="/calendar" actionLabel="전체 일정 보기">
            <MiniCalendar
              items={calendar}
              monthDate={calendarMonth}
              onChangeMonth={setCalendarMonth}
            />
          </SectionCard>
          <SectionCard title="공지사항" actionTo="/notices" actionLabel="전체 보기">
            <NoticeList notices={notices} />
          </SectionCard>
        </div>
        <SectionCard
          className="events-section"
          title="지금 신청 중인 이벤트"
          actionTo="/events"
          actionLabel="전체 보기"
        >
          <EventCarousel events={events} />
        </SectionCard>
      </main>
      <MobileBottomNav />
    </div>
  )
}
