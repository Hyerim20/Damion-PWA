const pad = (n) => String(n).padStart(2, '0')
const now = new Date()
const dateAt = (offset, h = 18, m = 0) => {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
const dayText = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

export const demoUser = {
  id: 1,
  name: '김다모',
  studentId: '23123456',
  email: 'damoim@seoultech.ac.kr',
  phone: '010-1234-5678',
  major: '컴퓨터공학과',
  grade: '3학년',
  feePaid: true,
  identityVerified: true,
}

export const events = [
  {
    id: 1,
    title: 'MT',
    summary: '친목도 다지고 잊지 못할 추억을 만들어요.',
    description:
      '전공 친구들과 함께 떠나는 1박 2일 MT입니다. 레크리에이션과 자유시간, 단체 프로그램이 준비되어 있습니다.',
    location: '가평 자연휴양림',
    startAt: dateAt(15, 10),
    endAt: dateAt(16, 16),
    applyStartAt: dateAt(-7, 10),
    applyEndAt: dateAt(7, 23, 59),
    paidPrice: 30000,
    unpaidPrice: 50000,
    capacity: 120,
    appliedCount: 92,
    status: 'OPEN',
    badgeLabel: '참여자 모집',
    imageUrl: '/assets/home/event-mt.webp',
    requireFeePaid: false,
    benefits: [
      '학생회비 납부자는 할인 혜택이 적용됩니다.',
      '신청 시 회원가입 정보를 자동으로 사용합니다.',
    ],
    refundPolicies: [
      { label: '행사 7일 전까지', rate: 100 },
      { label: '행사 3일 전까지', rate: 70 },
      { label: '이후', rate: 0 },
    ],
  },
  {
    id: 2,
    title: '개강파티',
    summary: '새 학기의 시작을 함께 즐기는 개강파티',
    description:
      '다모임 개강파티에 초대합니다. 공연, 이벤트, 포토존 등 다양한 프로그램이 준비되어 있습니다.',
    location: '교내 체육관 및 광장',
    startAt: dateAt(20, 18),
    endAt: dateAt(20, 22),
    applyStartAt: dateAt(-4, 9),
    applyEndAt: dateAt(12, 23, 59),
    paidPrice: 0,
    unpaidPrice: 0,
    capacity: 200,
    appliedCount: 150,
    status: 'OPEN',
    badgeLabel: '행사 참여 가능',
    imageUrl: '/assets/home/event-party.webp',
    requireFeePaid: false,
    benefits: ['누구나 무료 참여 가능합니다.'],
    refundPolicies: [],
  },
  {
    id: 3,
    title: '간식행사',
    summary: '시험기간 응원 간식행사',
    description: '시험기간을 맞아 학생회에서 간식을 준비했습니다. 선착순으로 배부됩니다.',
    location: '학생회관 1층 로비',
    startAt: dateAt(5, 14),
    endAt: dateAt(5, 16),
    applyStartAt: dateAt(-1, 9),
    applyEndAt: dateAt(4, 23, 59),
    paidPrice: 0,
    unpaidPrice: 0,
    capacity: 80,
    appliedCount: 47,
    status: 'OPEN',
    badgeLabel: '선착순 참여',
    imageUrl: '/assets/home/event-snack.webp',
    requireFeePaid: false,
    benefits: ['선착순 80명에게 간식을 제공합니다.'],
    refundPolicies: [],
  },
  {
    id: 4,
    title: '학생회비 납부',
    summary: '학생회비 납부자 인증 및 상태 확인',
    description: '학생회비 납부 여부를 확인하고 납부자 전용 혜택을 확인할 수 있습니다.',
    location: '온라인',
    startAt: dateAt(-30),
    endAt: dateAt(120),
    applyStartAt: dateAt(-30),
    applyEndAt: dateAt(120),
    paidPrice: 0,
    unpaidPrice: 0,
    capacity: null,
    appliedCount: 842,
    status: 'ALWAYS',
    badgeLabel: '상시 진행',
    imageUrl: '/assets/home/event-fee.webp',
    requireFeePaid: false,
    benefits: ['납부자 인증 상태는 마이페이지에서 확인할 수 있습니다.'],
    refundPolicies: [],
  },
  {
    id: 5,
    title: '과잠 공동구매',
    summary: '2026학년도 학과 과잠 공동구매',
    description: '학생 의견으로 선정된 디자인의 학과 과잠 공동구매입니다.',
    location: '온라인 신청',
    startAt: dateAt(28),
    endAt: dateAt(45),
    applyStartAt: dateAt(2),
    applyEndAt: dateAt(22, 23, 59),
    paidPrice: 68000,
    unpaidPrice: 68000,
    capacity: null,
    appliedCount: 61,
    status: 'OPEN',
    badgeLabel: '공동구매',
    imageUrl: '/assets/home/survey-jacket.png',
    requireFeePaid: false,
    benefits: ['사이즈 선택은 결제 단계에서 진행합니다.'],
    refundPolicies: [
      { label: '주문 확정 전', rate: 100 },
      { label: '제작 시작 후', rate: 0 },
    ],
  },
]

export const notices = [
  {
    id: 1,
    title: '2026 개강파티 안내',
    publishedAt: dateAt(-1, 16),
    pinned: true,
    category: '공지',
    content: '2026학년도 2학기 개강파티가 진행됩니다. 행사 일정과 참여 방법을 확인해 주세요.',
    imageUrl: '/assets/home/event-party.webp',
  },
  {
    id: 2,
    title: 'MT 장소 및 일정 확정',
    publishedAt: dateAt(-3, 10),
    pinned: false,
    category: '공지',
    content:
      'MT 장소는 가평 자연휴양림으로 확정되었습니다. 상세 일정은 이벤트 페이지에서 확인할 수 있습니다.',
    imageUrl: '/assets/home/event-mt.webp',
  },
  {
    id: 3,
    title: '간식행사 진행 안내',
    publishedAt: dateAt(-5, 12),
    pinned: false,
    category: '행사',
    content: '시험기간 간식행사를 진행합니다. 선착순 신청 후 학생회관 1층에서 수령해 주세요.',
    imageUrl: '/assets/home/event-snack.webp',
  },
  {
    id: 4,
    title: '2학기 학생회 주요 일정',
    publishedAt: dateAt(-7, 9),
    pinned: false,
    category: '일정',
    content: '2학기 주요 행사와 설문 일정을 안내합니다. 캘린더에서 한눈에 확인할 수 있습니다.',
  },
  {
    id: 5,
    title: '학생회비 납부자 혜택 안내',
    publishedAt: dateAt(-9, 11),
    pinned: false,
    category: '회비',
    content: '학생회비 납부자는 일부 유료 행사에서 할인 혜택을 받을 수 있습니다.',
  },
]

export const surveys = [
  {
    id: 1,
    title: '개강파티 수요조사',
    subtitle: '여러분의 의견이 더 좋은 행사를 만듭니다!',
    startAt: dateAt(-3, 9),
    endAt: dateAt(4, 23, 59),
    status: 'OPEN',
    responses: 412,
    questions: [
      {
        id: 1,
        type: 'single',
        title: '개강파티에 참여할 의향이 있나요?',
        options: [
          '꼭 참여하고 싶어요',
          '일정이 맞으면 참여할게요',
          '아직 모르겠어요',
          '참여하지 않을 것 같아요',
        ],
      },
      {
        id: 2,
        type: 'single',
        title: '가장 기대되는 프로그램은 무엇인가요?',
        options: ['공연', '레크리에이션', '포토존', '경품 이벤트'],
      },
    ],
  },
  {
    id: 2,
    title: 'MT 위치 투표',
    subtitle: '어디로 떠날까요?',
    startAt: dateAt(-2, 10),
    endAt: dateAt(3, 18),
    status: 'OPEN',
    responses: 298,
    questions: [
      {
        id: 1,
        type: 'single',
        title: '선호하는 MT 장소를 선택해 주세요.',
        options: ['가평', '춘천', '양평', '대성리'],
      },
    ],
  },
  {
    id: 3,
    title: '과잠 디자인 투표',
    subtitle: '여러분의 선택을 기다립니다',
    startAt: dateAt(-1, 12),
    endAt: dateAt(8, 18),
    status: 'OPEN',
    responses: 342,
    questions: [
      {
        id: 1,
        type: 'single',
        title: '선호하는 과잠 디자인을 선택해 주세요.',
        options: ['A안 - 클래식 네이비', 'B안 - 블루 포인트', 'C안 - 미니멀 네이비'],
      },
    ],
  },
]

export const calendarItems = [
  {
    id: 1,
    title: '개강파티 신청 마감',
    startsAt: events[1].applyEndAt,
    type: 'EVENT',
    linkedEntityId: 2,
  },
  { id: 2, title: '간식행사 진행', startsAt: events[2].startAt, type: 'EVENT', linkedEntityId: 3 },
  { id: 3, title: 'MT 참가자 발표', startsAt: dateAt(9, 18), type: 'EVENT', linkedEntityId: 1 },
  {
    id: 4,
    title: '과잠 디자인 투표 마감',
    startsAt: surveys[2].endAt,
    type: 'SURVEY',
    linkedEntityId: 3,
  },
  {
    id: 5,
    title: 'MT 위치 투표 마감',
    startsAt: surveys[1].endAt,
    type: 'SURVEY',
    linkedEntityId: 2,
  },
  {
    id: 6,
    title: '학생회비 납부 확인',
    startsAt: dateAt(16, 10),
    type: 'PAYMENT',
    linkedEntityId: null,
  },
  {
    id: 7,
    title: '정기 학생회 회의',
    startsAt: dateAt(12, 18),
    type: 'MANUAL',
    linkedEntityId: null,
  },
]

export const spending = [
  {
    id: 1,
    date: dateAt(-3, 12),
    category: '행사',
    title: '개강파티 무대 대여',
    income: 0,
    expense: 1250000,
    proof: true,
  },
  {
    id: 2,
    date: dateAt(-5, 11),
    category: '복지',
    title: '시험기간 간식 구입',
    income: 0,
    expense: 482000,
    proof: true,
  },
  {
    id: 3,
    date: dateAt(-7, 14),
    category: '운영',
    title: '학생회실 비품 구입',
    income: 0,
    expense: 168000,
    proof: true,
  },
  {
    id: 4,
    date: dateAt(-12, 10),
    category: '회비',
    title: '2학기 학생회비 수납',
    income: 3540000,
    expense: 0,
    proof: false,
  },
  {
    id: 5,
    date: dateAt(-18, 17),
    category: '홍보',
    title: '행사 홍보물 출력',
    income: 0,
    expense: 95000,
    proof: true,
  },
]

export const applications = [
  {
    id: 101,
    eventId: 1,
    title: 'MT',
    status: 'PAID',
    appliedAt: dateAt(-2, 14),
    amount: 30000,
    imageUrl: '/assets/home/event-mt.webp',
  },
  {
    id: 102,
    eventId: 2,
    title: '개강파티',
    status: 'APPLIED',
    appliedAt: dateAt(-1, 10),
    amount: 0,
    imageUrl: '/assets/home/event-party.webp',
  },
]

export const cancellations = [
  {
    id: 201,
    eventId: 3,
    title: '간식행사',
    status: 'CANCELLED',
    cancelledAt: dateAt(-6, 16),
    refundAmount: 0,
    imageUrl: '/assets/home/event-snack.webp',
  },
]

export const favorites = [events[0], events[4]]

export const notifications = [
  {
    id: 1,
    title: '개강파티 신청 마감 임박',
    body: '신청 마감까지 3일 남았습니다.',
    time: '5분 전',
    type: 'EVENT',
    to: '/events/2',
    read: false,
  },
  {
    id: 2,
    title: 'MT 장소 투표 결과 발표',
    body: '가평이 최종 장소로 선정되었습니다.',
    time: '1시간 전',
    type: 'SURVEY',
    to: '/surveys/2',
    read: false,
  },
  {
    id: 3,
    title: '간식행사 당첨자 발표',
    body: '선착순 신청 결과를 확인해 주세요.',
    time: '3시간 전',
    type: 'EVENT',
    to: '/events/3',
    read: false,
  },
  {
    id: 4,
    title: '학생회비 납부 인증 완료',
    body: '납부자 인증이 완료되었습니다.',
    time: '어제',
    type: 'PAYMENT',
    to: '/mypage',
    read: true,
  },
]

export const chatHistory = [
  {
    id: 1,
    title: 'MT 신청 및 환불 문의',
    updatedAt: '오늘 14:32',
    preview: 'MT 신청 취소 시 환불 금액이 궁금해요.',
  },
  {
    id: 2,
    title: '학생회비 납부 확인',
    updatedAt: '어제 11:10',
    preview: '제가 납부자로 인증되었는지 확인하고 싶어요.',
  },
]

export const adminStats = {
  ongoingEvents: 3,
  totalApplicants: 1248,
  paidCount: 1031,
  unpaidCount: 217,
  paymentRate: 82.6,
}

export const adminMembers = [
  {
    id: 1,
    name: '김다모',
    studentId: '23123456',
    phone: '010-1234-5678',
    paid: true,
    verified: true,
  },
  {
    id: 2,
    name: '이서울',
    studentId: '22123451',
    phone: '010-2345-6789',
    paid: true,
    verified: true,
  },
  {
    id: 3,
    name: '박화랑',
    studentId: '24123452',
    phone: '010-3456-7890',
    paid: false,
    verified: true,
  },
  {
    id: 4,
    name: '최테크',
    studentId: '23123453',
    phone: '010-4567-8901',
    paid: false,
    verified: false,
  },
]

export const inquiries = [
  {
    id: 1247,
    user: '김다모',
    title: '회비 납부 확인',
    status: 'WAITING',
    time: '14:32',
    content: '안녕하세요. 회비 납부했는데 확인이 안돼요.',
  },
  {
    id: 1246,
    user: '이서울',
    title: '행사 참여 문의',
    status: 'IN_PROGRESS',
    time: '13:10',
    content: '개강파티는 몇 시부터인가요?',
  },
  {
    id: 1245,
    user: '박화랑',
    title: '영수증 요청',
    status: 'IN_PROGRESS',
    time: '09:21',
    content: '회비 납부 영수증 부탁드립니다.',
  },
]

export const formatDate = dayText
