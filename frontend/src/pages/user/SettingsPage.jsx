import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import './UserPages.css'
export default function SettingsPage() {
  const { resetDemoState } = useAppState()
  return (
    <UserPageShell compact>
      <PageTitle title="설정" backTo="/mypage" />
      <section className="content-card">
        <div className="content-card__body">
          <div className="info-list">
            <div className="info-row">
              <dt>서비스 버전</dt>
              <dd>Interactive Prototype 0.2</dd>
            </div>
            <div className="info-row">
              <dt>데모 상태 초기화</dt>
              <dd>
                <button className="secondary-btn" onClick={resetDemoState}>
                  초기 데이터로 복원
                </button>
              </dd>
            </div>
          </div>
          <p style={{ fontSize: 12, color: '#7f8a9a', marginTop: 16 }}>
            관심목록, 신청·취소 내역, 알림, 상담 히스토리는 브라우저에 저장되어 페이지를 이동하거나
            새로고침해도 유지됩니다.
          </p>
        </div>
      </section>
    </UserPageShell>
  )
}
