import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/user/HomePage'
import PlaceholderPage from './pages/user/PlaceholderPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/events" element={<PlaceholderPage title="이벤트" description="이벤트 전체 목록 페이지" />} />
      <Route path="/events/:id" element={<PlaceholderPage title="이벤트 상세" description="신청·금액·일정·취소 흐름이 연결될 상세 페이지" />} />
      <Route path="/calendar" element={<PlaceholderPage title="캘린더" description="이벤트와 설문 일정이 자동 연동되는 전체 일정 페이지" />} />
      <Route path="/notices" element={<PlaceholderPage title="공지사항" description="학생회 공지 목록" />} />
      <Route path="/spending" element={<PlaceholderPage title="투명한 사용 내역" description="학생회비 사용 내역 공개 페이지" />} />
      <Route path="/chatbot" element={<PlaceholderPage title="AI 챗봇 상담" description="Rule 데이터를 기반으로 답변하는 상담 화면" />} />
      <Route path="/mypage" element={<PlaceholderPage title="마이페이지" description="납부/인증 상태, 신청/취소/관심/상담 내역" />} />
      <Route path="/login" element={<PlaceholderPage title="로그인" description="이메일 로그인 및 카카오 로그인" />} />
      <Route path="/signup" element={<PlaceholderPage title="회원가입" description="이름·학번·학교 이메일·전화번호를 최초 가입 시 입력" />} />
      <Route path="/refund/preview" element={<PlaceholderPage title="신청 취소 1단계" description="예상 환불 금액 확인" />} />
      <Route path="/refund/confirm" element={<PlaceholderPage title="신청 취소 2단계" description="최종 취소 확인" />} />
      <Route path="/refund/complete" element={<PlaceholderPage title="신청 취소 3단계" description="환불 처리 결과" />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
