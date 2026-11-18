import UserHeader from '../layout/UserHeader'
import MobileBottomNav from '../layout/MobileBottomNav'
import PromotionNotificationPopup from './PromotionNotificationPopup'
import './UserPageShell.css'

export default function UserPageShell({ children, loggedIn, compact = false }) {
  return (
    <div className={`user-page-shell ${compact ? 'user-page-shell--compact' : ''}`}>
      <UserHeader loggedIn={loggedIn} />
      <main className="user-page-shell__main page-container">{children}</main>
      <PromotionNotificationPopup />
      <MobileBottomNav />
    </div>
  )
}
