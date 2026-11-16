import SchoolIdentityPage from './pages/user/SchoolIdentityPage'
import AdminOperationsPage from './pages/admin/AdminOperationsPage'
import KakaoCallbackPage from './pages/user/KakaoCallbackPage'
import PaymentHistoryPage from './pages/user/PaymentHistoryPage'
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
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage'
import AdminActivityPage from './pages/admin/AdminActivityPage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import RequireAdmin from './components/admin/RequireAdmin'
import RequireUser from './components/user/RequireUser'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/events"
        element={
          <RequireUser>
            <EventsPage />
          </RequireUser>
        }
      />
      <Route
        path="/events/:id"
        element={
          <RequireUser>
            <EventDetailPage />
          </RequireUser>
        }
      />
      <Route
        path="/events/:id/apply"
        element={
          <RequireUser>
            <ApplyConfirmPage />
          </RequireUser>
        }
      />
      <Route
        path="/payments/:eventId"
        element={
          <RequireUser>
            <PaymentPage />
          </RequireUser>
        }
      />
      <Route
        path="/payments/success"
        element={
          <RequireUser>
            <PaymentResultPage success />
          </RequireUser>
        }
      />
      <Route
        path="/payments/fail"
        element={
          <RequireUser>
            <PaymentResultPage success={false} />
          </RequireUser>
        }
      />
      <Route
        path="/refund/preview"
        element={
          <RequireUser>
            <RefundFlowPage step={1} />
          </RequireUser>
        }
      />
      <Route
        path="/refund/confirm"
        element={
          <RequireUser>
            <RefundFlowPage step={2} />
          </RequireUser>
        }
      />
      <Route
        path="/refund/complete"
        element={
          <RequireUser>
            <RefundFlowPage step={3} />
          </RequireUser>
        }
      />
      <Route
        path="/calendar"
        element={
          <RequireUser>
            <CalendarPage />
          </RequireUser>
        }
      />
      <Route
        path="/notices"
        element={
          <RequireUser>
            <NoticesPage />
          </RequireUser>
        }
      />
      <Route
        path="/notices/:id"
        element={
          <RequireUser>
            <NoticeDetailPage />
          </RequireUser>
        }
      />
      <Route
        path="/spending"
        element={
          <RequireUser>
            <SpendingPage />
          </RequireUser>
        }
      />
      <Route
        path="/surveys"
        element={
          <RequireUser>
            <SurveysPage />
          </RequireUser>
        }
      />
      <Route
        path="/surveys/complete"
        element={
          <RequireUser>
            <SurveyCompletePage />
          </RequireUser>
        }
      />
      <Route
        path="/surveys/:id"
        element={
          <RequireUser>
            <SurveyDetailPage />
          </RequireUser>
        }
      />
      <Route
        path="/chatbot"
        element={
          <RequireUser>
            <ChatbotPage />
          </RequireUser>
        }
      />
      <Route path="/auth/kakao/callback" element={<KakaoCallbackPage />} />
      <Route
        path="/account/verify"
        element={
          <RequireUser allowUnverified>
            <SchoolIdentityPage />
          </RequireUser>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify-email" element={<EmailVerifyPage />} />
      <Route path="/password-reset" element={<PasswordResetPage />} />
      <Route
        path="/mypage/payments"
        element={
          <RequireUser>
            <PaymentHistoryPage />
          </RequireUser>
        }
      />
      <Route
        path="/mypage"
        element={
          <RequireUser>
            <MyPage />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/applications"
        element={
          <RequireUser>
            <MyListPage type="applications" />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/cancellations"
        element={
          <RequireUser>
            <MyListPage type="cancellations" />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/favorites"
        element={
          <RequireUser>
            <MyListPage type="favorites" />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/chat-history"
        element={
          <RequireUser>
            <MyListPage type="chat" />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/profile"
        element={
          <RequireUser>
            <ProfileEditPage />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/notifications/settings"
        element={
          <RequireUser>
            <NotificationSettingsPage />
          </RequireUser>
        }
      />
      <Route
        path="/mypage/settings"
        element={
          <RequireUser>
            <SettingsPage />
          </RequireUser>
        }
      />
      <Route
        path="/notifications"
        element={
          <RequireUser>
            <NotificationsPage />
          </RequireUser>
        }
      />
      <Route
        path="/inquiries/new"
        element={
          <RequireUser>
            <InquiryFormPage />
          </RequireUser>
        }
      />
      <Route
        path="/inquiries/:conversationId/chat"
        element={
          <RequireUser>
            <StudentCouncilChatPage />
          </RequireUser>
        }
      />

      <Route
        path="/admin/operations"
        element={
          <RequireAdmin>
            <AdminOperationsPage />
          </RequireAdmin>
        }
      />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminDashboardPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/events"
        element={
          <RequireAdmin>
            <AdminEventsPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/events/new"
        element={
          <RequireAdmin>
            <AdminEventFormPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/events/:id"
        element={
          <RequireAdmin>
            <AdminEventDetailPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/events/:id/edit"
        element={
          <RequireAdmin>
            <AdminEventFormPage edit />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/calendar"
        element={
          <RequireAdmin>
            <AdminCalendarPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/members"
        element={
          <RequireAdmin>
            <AdminMembersPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/notices"
        element={
          <RequireAdmin>
            <AdminNoticesPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/notices/new"
        element={
          <RequireAdmin>
            <AdminNoticeFormPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/notices/:id/edit"
        element={
          <RequireAdmin>
            <AdminNoticeFormPage edit />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/surveys"
        element={
          <RequireAdmin>
            <AdminSurveysPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/surveys/new"
        element={
          <RequireAdmin>
            <AdminSurveyFormPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/surveys/:id/edit"
        element={
          <RequireAdmin>
            <AdminSurveyFormPage edit />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/surveys/:id/results"
        element={
          <RequireAdmin>
            <AdminSurveyResultsPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/inquiries"
        element={
          <RequireAdmin>
            <AdminInquiriesPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/refunds"
        element={
          <RequireAdmin>
            <AdminRefundsPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/spending"
        element={
          <RequireAdmin>
            <AdminSpendingPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <RequireAdmin>
            <AdminNotificationsPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/activity"
        element={
          <RequireAdmin>
            <AdminActivityPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <RequireAdmin>
            <AdminSettingsPage />
          </RequireAdmin>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
