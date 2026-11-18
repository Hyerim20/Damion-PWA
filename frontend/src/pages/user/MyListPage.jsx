import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import { useAppState } from '../../state/AppStateContext'
import { chatApi, mapServerConversation } from '../../api/chatApi'
import './UserPages.css'
import './MyPages.css'
export default function MyListPage({ type = 'applications' }) {
  const { refreshMe, events, applications, cancellations, favoriteIds, conversations } =
    useAppState()
  const [serverChats, setServerChats] = useState(null)
  const location = useLocation()
  useEffect(() => {
    if (type === 'applications' || type === 'cancellations') refreshMe().catch(() => {})
  }, [type])
  useEffect(() => {
    if (type !== 'chat') return
    chatApi
      .mine()
      .then((rows) => setServerChats(rows.map(mapServerConversation)))
      .catch(() => setServerChats([]))
  }, [type])
  const favorites = events.filter((e) => favoriteIds.includes(e.id))
  const chatHistory = useMemo(
    () =>
      [
        ...conversations.filter((c) => c.type === 'BOT'),
        ...(serverChats ?? conversations.filter((c) => c.type === 'HUMAN')),
      ].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))),
    [conversations, serverChats],
  )
  const conf = {
    applications: ['신청 내역', applications],
    cancellations: ['취소·환불 내역', cancellations],
    favorites: ['관심 목록', favorites],
    chat: ['상담 내역', chatHistory],
  }[type]
  const [title, items] = conf
  const applicationStatus = (x) =>
    x.status === 'WAITING'
      ? { tone: 'orange', label: `대기 ${x.waitingPosition ?? '-'}번` }
      : x.status === 'PAYMENT_REQUIRED'
        ? { tone: 'orange', label: '결제 필요' }
        : x.status === 'PAID'
          ? { tone: 'green', label: '결제 완료' }
          : { tone: 'blue', label: '신청 완료' }
  return (
    <UserPageShell>
      <PageTitle title={title} backTo="/mypage" />
      {location.state?.notice && <p className="my-list-notice">{location.state.notice}</p>}
      {items.length === 0 ? (
        <EmptyState
          title="아직 내역이 없습니다."
          description="활동 후 이곳에서 바로 확인할 수 있습니다."
        />
      ) : (
        <section className="content-card">
          <div className="content-card__body my-list-page">
            {type === 'chat'
              ? items.map((x) => (
                  <Link
                    className="my-chat-row"
                    to={
                      x.type === 'HUMAN'
                        ? `/inquiries/${x.id}/chat`
                        : `/chatbot?conversation=${x.id}`
                    }
                    key={x.id}
                  >
                    <div>
                      <strong>
                        {x.type === 'HUMAN' ? '학생회 · ' : ''}
                        {x.title}
                      </strong>
                      <p>{x.preview}</p>
                    </div>
                    <span>
                      {x.updatedAt && String(x.updatedAt).includes('T')
                        ? new Date(x.updatedAt).toLocaleString('ko-KR')
                        : x.updatedAt}
                    </span>
                  </Link>
                ))
              : items.map((x) => {
                  const status = applicationStatus(x)
                  return (
                    <div className="my-activity-row" key={x.id}>
                      <img src={x.imageUrl} alt="" />
                      <div>
                        <strong>{x.title}</strong>
                        <p>
                          {type === 'cancellations'
                            ? `취소일 ${new Date(x.cancelledAt).toLocaleDateString('ko-KR')}`
                            : type === 'favorites'
                              ? x.summary
                              : x.status === 'PAYMENT_REQUIRED' && x.paymentDeadline
                                ? `결제 기한 ${new Date(x.paymentDeadline).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`
                                : `신청일 ${new Date(x.appliedAt).toLocaleDateString('ko-KR')}`}
                        </p>
                        <StatusBadge
                          tone={
                            type === 'cancellations'
                              ? 'gray'
                              : type === 'favorites'
                                ? 'red'
                                : status.tone
                          }
                        >
                          {type === 'cancellations'
                            ? '취소 완료'
                            : type === 'favorites'
                              ? '관심 이벤트'
                              : status.label}
                        </StatusBadge>
                      </div>
                      <div className="my-activity-row__action">
                        {type === 'applications' && (
                          <>
                            {x.status === 'PAYMENT_REQUIRED' ? (
                              <Link className="primary-btn" to={`/payments/${x.eventId}`}>
                                결제하기
                              </Link>
                            ) : (
                              <Link className="secondary-btn" to={`/events/${x.eventId}`}>
                                상세 보기
                              </Link>
                            )}
                            <Link className="ghost-btn" to={`/refund/preview?eventId=${x.eventId}`}>
                              {x.status === 'WAITING' ? '대기 취소' : '신청 취소'}
                            </Link>
                          </>
                        )}
                        {type === 'favorites' && (
                          <Link className="primary-btn" to={`/events/${x.id}`}>
                            이벤트 보기
                          </Link>
                        )}
                        {type === 'cancellations' && (
                          <>
                            {x.reapplyAllowed ? (
                              <Link className="primary-btn" to={`/events/${x.eventId}`}>
                                다시 신청하기
                              </Link>
                            ) : (
                              <Link className="ghost-btn" to="/chatbot">
                                학생회 문의
                              </Link>
                            )}
                            <span>환불 {x.refundAmount.toLocaleString()}원</span>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
          </div>
        </section>
      )}
    </UserPageShell>
  )
}
