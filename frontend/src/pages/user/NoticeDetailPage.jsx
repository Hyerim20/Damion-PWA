import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import './UserPages.css'
import './NoticePages.css'
import { useAppState } from '../../state/AppStateContext'
export default function NoticeDetailPage() {
  const { id } = useParams()
  const { notices } = useAppState()
  const n = useMemo(() => notices.find((x) => x.id === Number(id)) ?? notices[0], [id, notices])
  return (
    <UserPageShell compact>
      <PageTitle title="공지사항 상세" backTo="/notices" />
      <article className="content-card notice-detail">
        <div className="notice-detail__header">
          <StatusBadge tone="blue">{n.category}</StatusBadge>
          <h1>{n.title}</h1>
          <div className="notice-meta">
            <span>다모임 학생회</span>
            <span>{new Date(n.publishedAt).toLocaleString('ko-KR')}</span>
          </div>
        </div>
        {n.imageUrl && <img className="notice-detail__image" src={n.imageUrl} alt="" />}
        <div className="notice-detail__content">
          <p>{n.content}</p>
          <p>관련 일정과 참여 방법은 다모임의 이벤트 및 캘린더 메뉴에서 확인할 수 있습니다.</p>
          <p>문의가 필요한 경우 AI 챗봇 상담 또는 학생회 문의 기능을 이용해 주세요.</p>
        </div>
      </article>
    </UserPageShell>
  )
}
