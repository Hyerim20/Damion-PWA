import { useState } from 'react'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
import './MyPages.css'
const initial = [
  ['event', '이벤트 신청/마감 알림', true],
  ['survey', '설문 시작/마감 알림', true],
  ['payment', '결제·환불 처리 알림', true],
  ['notice', '중요 공지 알림', true],
  ['marketing', '행사 추천 알림', true],
]
export default function NotificationSettingsPage() {
  const [state, setState] = useState(Object.fromEntries(initial.map(([k, , v]) => [k, v]))),
    [testing, setTesting] = useState(false),
    [message, setMessage] = useState('')
  const { sendPromotionPreview } = useAppState()
  const preview = async () => {
    setTesting(true)
    setMessage('')
    try {
      await sendPromotionPreview()
      setMessage('미리보기 알림을 보냈습니다.')
    } catch (e) {
      setMessage(e.message)
    } finally {
      setTesting(false)
    }
  }
  return (
    <UserPageShell compact>
      <PageTitle title="알림 설정" backTo="/mypage" />
      <section className="content-card">
        <div className="content-card__body notification-settings-list">
          {initial.map(([k, label]) => (
            <div key={k}>
              <span>{label}</span>
              <button
                className={`toggle ${state[k] ? 'on' : ''}`}
                onClick={() => setState({ ...state, [k]: !state[k] })}
              >
                <i />
              </button>
            </div>
          ))}
          <div className="notification-preview">
            <div>
              <strong>홍보 알림 미리보기</strong>
              <p>현재 계정으로 팝업과 알림센터 표시를 확인합니다.</p>
              {message && <small>{message}</small>}
            </div>
            <button className="secondary-btn" disabled={testing} onClick={preview}>
              {testing ? '보내는 중...' : '테스트 알림 받기'}
            </button>
          </div>
        </div>
      </section>
    </UserPageShell>
  )
}
