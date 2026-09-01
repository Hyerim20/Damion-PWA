const iso = (days, hour = 18) => {
  const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour,0,0,0); return d.toISOString()
}

export const fallbackEvents = [
  { id: 1, title: 'MT', summary: '친목도 다지고 잊지 못할 추억을 만들어요.', location: '가평 자연휴양림', startAt: iso(15), endAt: iso(16), applyEndAt: iso(7, 23), paidPrice: 30000, unpaidPrice: 50000, capacity: 120, status: 'OPEN', badgeLabel: '참여자 모집', imageUrl: '/event-mt.svg' },
  { id: 2, title: '개강파티', summary: '학교 체육관 및 광장', location: '교내 체육관', startAt: iso(20), endAt: iso(20, 22), applyEndAt: iso(12, 23), paidPrice: 0, unpaidPrice: 0, capacity: 200, status: 'OPEN', badgeLabel: '행사 참여 가능', imageUrl: '/event-party.svg' },
  { id: 3, title: '간식행사', summary: '학생회관 1층 로비', location: '학생회관 1층', startAt: iso(5, 14), endAt: iso(5, 16), applyEndAt: iso(4, 23), paidPrice: 0, unpaidPrice: 0, capacity: 80, status: 'OPEN', badgeLabel: '선착순 참여', imageUrl: '/event-snack.svg' },
  { id: 4, title: '학생회비 납부', summary: '학생회비 납부자 인증 및 상태 확인', location: '온라인', startAt: iso(0), endAt: iso(120), applyEndAt: iso(120), paidPrice: 0, unpaidPrice: 0, capacity: null, status: 'ALWAYS', badgeLabel: '상시 진행', imageUrl: '/event-fee.svg' }
]

export const fallbackNotices = [
  { id: 1, title: '2026 개강파티 안내', publishedAt: iso(-1), pinned: true },
  { id: 2, title: 'MT 장소 및 일정 확정', publishedAt: iso(-3), pinned: false },
  { id: 3, title: '간식행사 진행 안내', publishedAt: iso(-5), pinned: false },
  { id: 4, title: '2학기 학생회 주요 일정', publishedAt: iso(-7), pinned: false }
]

export const fallbackCalendar = [
  { id: 1, title: '개강파티 신청 마감', startsAt: iso(12, 23), type: 'EVENT', linkedEntityId: 2 },
  { id: 2, title: '간식행사 진행', startsAt: iso(5, 14), type: 'EVENT', linkedEntityId: 3 },
  { id: 3, title: 'MT 참가자 발표', startsAt: iso(9, 18), type: 'EVENT', linkedEntityId: 1 },
  { id: 4, title: '과잠 디자인 투표 마감', startsAt: iso(18, 18), type: 'SURVEY', linkedEntityId: 1 }
]
