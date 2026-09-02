import { useEffect, useState } from 'react'
import UserHeader from '../../components/layout/UserHeader'
import MobileBottomNav from '../../components/layout/MobileBottomNav'
import HeroArea from '../../components/home/HeroArea'
import HomeIntro from '../../components/home/HomeIntro'
import MiniCalendar from '../../components/home/MiniCalendar'
import NoticeList from '../../components/home/NoticeList'
import EventCarousel from '../../components/home/EventCarousel'
import SectionCard from '../../components/common/SectionCard'
import { homeApi } from '../../api/homeApi'
import { fallbackCalendar, fallbackEvents, fallbackNotices } from '../../data/fallbackData'
import './HomePage.css'

const firstOfMonth=date=>new Date(date.getFullYear(),date.getMonth(),1)
const isSameMonth=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()

export default function HomePage(){
  const now=new Date()
  const [events,setEvents]=useState(fallbackEvents)
  const [notices,setNotices]=useState(fallbackNotices)
  const [calendar,setCalendar]=useState(fallbackCalendar)
  const [calendarMonth,setCalendarMonth]=useState(firstOfMonth(now))

  useEffect(()=>{
    Promise.allSettled([homeApi.events(),homeApi.notices()]).then(([e,n])=>{
      if(e.status==='fulfilled'&&e.value?.length)setEvents(e.value)
      if(n.status==='fulfilled'&&n.value?.length)setNotices(n.value)
    })
  },[])

  useEffect(()=>{
    homeApi.calendar(calendarMonth.getFullYear(),calendarMonth.getMonth()+1)
      .then(data=>setCalendar(data??[]))
      .catch(()=>setCalendar(isSameMonth(calendarMonth,now)?fallbackCalendar:[]))
  },[calendarMonth])

  return <div className="home-page">
    <UserHeader/>
    <main className="page-container home-main">
      <HeroArea/>
      <div className="home-middle-grid">
        <section className="home-intro-card"><HomeIntro/></section>
        <SectionCard title="주요 일정 캘린더" actionTo="/calendar" actionLabel="전체 일정 보기">
          <MiniCalendar items={calendar} monthDate={calendarMonth} onChangeMonth={setCalendarMonth}/>
        </SectionCard>
        <SectionCard title="공지사항" actionTo="/notices" actionLabel="전체 보기">
          <NoticeList notices={notices}/>
        </SectionCard>
      </div>
      <SectionCard className="events-section" title="지금 신청 중인 이벤트" actionTo="/events" actionLabel="전체 보기">
        <EventCarousel events={events}/>
      </SectionCard>
    </main>
    <MobileBottomNav/>
  </div>
}
