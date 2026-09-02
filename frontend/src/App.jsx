import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/user/HomePage'
import EventsPage from './pages/user/EventsPage'
import EventDetailPage from './pages/user/EventDetailPage'
import ApplyConfirmPage from './pages/user/ApplyConfirmPage'
import PaymentPage from './pages/user/PaymentPage'
import PaymentResultPage from './pages/user/PaymentResultPage'
import RefundFlowPage from './pages/user/RefundFlowPage'
import CalendarPage from './pages/user/CalendarPage'
import NoticesPage from './pages/user/NoticesPage'
import NoticeDetailPage from './pages/user/NoticeDetailPage'
import SpendingPage from './pages/user/SpendingPage'
import SurveysPage from './pages/user/SurveysPage'
import SurveyDetailPage from './pages/user/SurveyDetailPage'
import SurveyCompletePage from './pages/user/SurveyCompletePage'
import ChatbotPage from './pages/user/ChatbotPage'
import LoginPage from './pages/user/LoginPage'
import SignupPage from './pages/user/SignupPage'
import EmailVerifyPage from './pages/user/EmailVerifyPage'
import PasswordResetPage from './pages/user/PasswordResetPage'
import MyPage from './pages/user/MyPage'
import MyListPage from './pages/user/MyListPage'
import ProfileEditPage from './pages/user/ProfileEditPage'
import NotificationSettingsPage from './pages/user/NotificationSettingsPage'
import NotificationsPage from './pages/user/NotificationsPage'
import SettingsPage from './pages/user/SettingsPage'
import InquiryFormPage from './pages/user/InquiryFormPage'
import StudentCouncilChatPage from './pages/user/StudentCouncilChatPage'

import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminEventsPage from './pages/admin/AdminEventsPage'
import AdminEventFormPage from './pages/admin/AdminEventFormPage'
import AdminEventDetailPage from './pages/admin/AdminEventDetailPage'
import AdminCalendarPage from './pages/admin/AdminCalendarPage'
import AdminMembersPage from './pages/admin/AdminMembersPage'
import AdminNoticesPage from './pages/admin/AdminNoticesPage'
import AdminNoticeFormPage from './pages/admin/AdminNoticeFormPage'
import AdminSurveysPage from './pages/admin/AdminSurveysPage'
import AdminSurveyFormPage from './pages/admin/AdminSurveyFormPage'
import AdminSurveyResultsPage from './pages/admin/AdminSurveyResultsPage'
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage'
import AdminRefundsPage from './pages/admin/AdminRefundsPage'
import AdminSpendingPage from './pages/admin/AdminSpendingPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

export default function App(){return <Routes>
  <Route path="/" element={<HomePage/>}/>
  <Route path="/events" element={<EventsPage/>}/>
  <Route path="/events/:id" element={<EventDetailPage/>}/>
  <Route path="/events/:id/apply" element={<ApplyConfirmPage/>}/>
  <Route path="/payments/:eventId" element={<PaymentPage/>}/>
  <Route path="/payments/success" element={<PaymentResultPage success/>}/>
  <Route path="/payments/fail" element={<PaymentResultPage success={false}/>}/>
  <Route path="/refund/preview" element={<RefundFlowPage step={1}/>}/>
  <Route path="/refund/confirm" element={<RefundFlowPage step={2}/>}/>
  <Route path="/refund/complete" element={<RefundFlowPage step={3}/>}/>
  <Route path="/calendar" element={<CalendarPage/>}/>
  <Route path="/notices" element={<NoticesPage/>}/>
  <Route path="/notices/:id" element={<NoticeDetailPage/>}/>
  <Route path="/spending" element={<SpendingPage/>}/>
  <Route path="/surveys" element={<SurveysPage/>}/>
  <Route path="/surveys/complete" element={<SurveyCompletePage/>}/>
  <Route path="/surveys/:id" element={<SurveyDetailPage/>}/>
  <Route path="/chatbot" element={<ChatbotPage/>}/>
  <Route path="/login" element={<LoginPage/>}/>
  <Route path="/signup" element={<SignupPage/>}/>
  <Route path="/verify-email" element={<EmailVerifyPage/>}/>
  <Route path="/password-reset" element={<PasswordResetPage/>}/>
  <Route path="/mypage" element={<MyPage/>}/>
  <Route path="/mypage/applications" element={<MyListPage type="applications"/>}/>
  <Route path="/mypage/cancellations" element={<MyListPage type="cancellations"/>}/>
  <Route path="/mypage/favorites" element={<MyListPage type="favorites"/>}/>
  <Route path="/mypage/chat-history" element={<MyListPage type="chat"/>}/>
  <Route path="/mypage/profile" element={<ProfileEditPage/>}/>
  <Route path="/mypage/notifications/settings" element={<NotificationSettingsPage/>}/>
  <Route path="/mypage/settings" element={<SettingsPage/>}/>
  <Route path="/notifications" element={<NotificationsPage/>}/>
  <Route path="/inquiries/new" element={<InquiryFormPage/>}/>
  <Route path="/inquiries/:conversationId/chat" element={<StudentCouncilChatPage/>}/>

  <Route path="/admin" element={<AdminDashboardPage/>}/>
  <Route path="/admin/events" element={<AdminEventsPage/>}/>
  <Route path="/admin/events/new" element={<AdminEventFormPage/>}/>
  <Route path="/admin/events/:id" element={<AdminEventDetailPage/>}/>
  <Route path="/admin/events/:id/edit" element={<AdminEventFormPage edit/>}/>
  <Route path="/admin/calendar" element={<AdminCalendarPage/>}/>
  <Route path="/admin/members" element={<AdminMembersPage/>}/>
  <Route path="/admin/notices" element={<AdminNoticesPage/>}/>
  <Route path="/admin/notices/new" element={<AdminNoticeFormPage/>}/>
  <Route path="/admin/notices/:id/edit" element={<AdminNoticeFormPage edit/>}/>
  <Route path="/admin/surveys" element={<AdminSurveysPage/>}/>
  <Route path="/admin/surveys/new" element={<AdminSurveyFormPage/>}/>
  <Route path="/admin/surveys/:id/edit" element={<AdminSurveyFormPage edit/>}/>
  <Route path="/admin/surveys/:id/results" element={<AdminSurveyResultsPage/>}/>
  <Route path="/admin/inquiries" element={<AdminInquiriesPage/>}/>
  <Route path="/admin/refunds" element={<AdminRefundsPage/>}/>
  <Route path="/admin/spending" element={<AdminSpendingPage/>}/>
  <Route path="/admin/settings" element={<AdminSettingsPage/>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/>
</Routes>}
