import { useEffect, useState } from 'react'
import UserHeader from '../../components/layout/UserHeader'
import MobileBottomNav from '../../components/layout/MobileBottomNav'
import HeroArea from '../../components/home/HeroArea'
import QuickLinks from '../../components/home/QuickLinks'
import MiniCalendar from '../../components/home/MiniCalendar'
import NoticeList from '../../components/home/NoticeList'
import EventCarousel from '../../components/home/EventCarousel'
import SectionCard from '../../components/common/SectionCard'
import { homeApi } from '../../api/homeApi'
import { fallbackCalendar, fallbackEvents, fallbackNotices } from '../../data/fallbackData'
import './HomePage.css'

export default function HomePage(){
  const [events,setEvents]=useState(fallbackEvents)
  const [notices,setNotices]=useState(fallbackNotices)
  const [calendar,setCalendar]=useState(fallbackCalendar)

  useEffect(()=>{
    const now=new Date()
    Promise.allSettled([homeApi.events(),homeApi.notices(),homeApi.calendar(now.getFullYear(),now.getMonth()+1)]).then(([e,n,c])=>{
      if(e.status==='fulfilled' && e.value?.length) setEvents(e.value)
      if(n.status==='fulfilled' && n.value?.length) setNotices(n.value)
      if(c.status==='fulfilled' && c.value?.length) setCalendar(c.value)
    })
  },[])

  return <div className="home-page">
    <UserHeader loggedIn={false}/>
    <main className="page-container home-main">
      <HeroArea/>
      <div className="home-middle-grid">
        <SectionCard className="intro-card" title="다모임에서 학생회를 더 투명하게, 우리의 학교생활을 더 중요하게">
          <p className="intro-copy">행사 신청부터 회비 사용 내역 확인까지<br/>모든 정보를 한 곳에서 쉽고 투명하게 확인하세요.</p>
          <QuickLinks/>
        </SectionCard>
        <SectionCard title="주요 일정 캘린더" actionTo="/calendar" actionLabel="전체 일정 보기">
          <MiniCalendar items={calendar}/>
        </SectionCard>
        <SectionCard title="공지사항" actionTo="/notices" actionLabel="전체보기">
          <NoticeList notices={notices}/>
        </SectionCard>
      </div>
      <SectionCard className="events-section" title="지금 신청 중인 이벤트" actionTo="/events" actionLabel="전체보기">
        <EventCarousel events={events}/>
      </SectionCard>
    </main>
    <MobileBottomNav/>
  </div>
}
