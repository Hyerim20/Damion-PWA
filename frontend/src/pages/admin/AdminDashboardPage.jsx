import { Link } from 'react-router-dom'
import { useState } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

const fmtMoney = (n) => `${Number(n || 0).toLocaleString('ko-KR')}원`
const typeTone = (t) =>
  t === 'EVENT' ? 'blue' : t === 'SURVEY' ? 'orange' : t === 'PAYMENT' ? 'green' : 'gray'
function LineChart({ data }) {
  if (!data?.length)
    return (
      <div style={{ padding: '44px 12px', textAlign: 'center', color: '#8b96a5' }}>
        수납 추이 데이터가 없습니다.
      </div>
    )
  const w = 620,
    h = 190,
    p = 20
  const vals = data.map((x) => x.amount)
  const min = Math.min(...vals) * 0.96,
    max = Math.max(...vals) * 1.02
  const pts = data.map((d, i) => {
    const x = p + (i * (w - p * 2)) / Math.max(1, data.length - 1)
    const y = h - p - ((d.amount - min) / (max - min || 1)) * (h - p * 2)
    return { x, y, ...d }
  })
  return (
    <div className="admin-line-chart">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="수납 추이 선 그래프">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1769e0" stopOpacity=".2" />
            <stop offset="1" stopColor="#1769e0" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={p}
            x2={w - p}
            y1={p + (i * (h - p * 2)) / 3}
            y2={p + (i * (h - p * 2)) / 3}
            className="chart-grid-line"
          />
        ))}
        <path
          d={`M ${pts.map((x) => `${x.x},${x.y}`).join(' L ')} L ${pts.at(-1).x},${h - p} L ${pts[0].x},${h - p} Z`}
          fill="url(#area)"
        />
        <polyline
          points={pts.map((x) => `${x.x},${x.y}`).join(' ')}
          fill="none"
          stroke="#1769e0"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {pts.map((x) => (
          <g key={x.label}>
            <circle cx={x.x} cy={x.y} r="5" fill="#fff" stroke="#1769e0" strokeWidth="3" />
            <text x={x.x} y={h - 3} textAnchor="middle" className="chart-axis-text">
              {x.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
function Donut({ paid, unpaid }) {
  const total = paid + unpaid
  const pct = total ? (paid / total) * 100 : 0
  return (
    <div className="admin-donut-wrap">
      <div className="admin-donut" style={{ '--pct': `${pct}%` }}>
        <div>
          <strong>{pct.toFixed(1)}%</strong>
          <span>납부율</span>
        </div>
      </div>
      <div className="admin-donut-legend">
        <span>
          <i className="paid" />
          납부자 <b>{paid.toLocaleString()}명</b>
        </span>
        <span>
          <i className="unpaid" />
          미납부자 <b>{unpaid.toLocaleString()}명</b>
        </span>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const {
    adminStats,
    feeTrend,
    calendarItems,
    conversations,
    inquiries,
    notices,
    events,
    auditLog,
    operationRecommendations,
    sendPromotionRecommendation,
  } = useAppState()
  const [sending, setSending] = useState('')
  const [recommendationMessage, setRecommendationMessage] = useState('')
  const [recommendationError, setRecommendationError] = useState('')
  const sendPromotion = async (item) => {
    setSending(item.key)
    setRecommendationMessage('')
    setRecommendationError('')
    try {
      const saved = await sendPromotionRecommendation(item.type, item.targetId)
      setRecommendationMessage(
        `${saved.recipientCount}명의 미참여자에게 알림을 보냈습니다. 이제 참여 증가량을 자동으로 추적합니다.`,
      )
    } catch (e) {
      setRecommendationError(e.message)
    } finally {
      setSending('')
    }
  }
  const human = conversations.filter((c) => c.type === 'HUMAN')
  const recentInquiries = [
    ...human.map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      time: c.updatedAt,
      to: '/admin/inquiries',
    })),
    ...inquiries.map((q) => ({
      id: q.id,
      title: q.title,
      status: q.status,
      time: q.updatedAt ?? q.time,
      to: '/admin/inquiries',
    })),
  ].slice(0, 5)
  const upcoming = [...calendarItems]
    .filter((x) => new Date(x.startsAt) >= new Date(Date.now() - 86400000))
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .slice(0, 5)
  const capacityEvents = events
    .filter((e) => e.capacity)
    .map((e) => ({ ...e, rate: Math.min(100, Math.round((e.appliedCount / e.capacity) * 100)) }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 4)
  return (
    <AdminShell title="대시보드">
      <div className="admin-grid-4 admin-dashboard-kpis">
        <div className="admin-section-card admin-kpi">
          <span>진행 중 이벤트</span>
          <strong>{adminStats.ongoingEvents}개</strong>
          <small className="kpi-delta">이번주 +1</small>
          <Link to="/admin/events">이벤트 관리 →</Link>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>총 신청자</span>
          <strong>{adminStats.totalApplicants.toLocaleString()}명</strong>
          <small className="kpi-delta">이번주 +{adminStats.weeklyApplicants}명</small>
          <Link to="/admin/events">신청자 현황 →</Link>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>납부율</span>
          <strong>{adminStats.paymentRate}%</strong>
          <small className="kpi-delta">이번주 +{adminStats.weeklyPaid}명 인증</small>
          <Link to="/admin/members">상세 통계 →</Link>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>미납부자 수</span>
          <strong className="red-highlight">{adminStats.unpaidCount.toLocaleString()}명</strong>
          <small className="kpi-muted">
            전체 {adminStats.paidCount + adminStats.unpaidCount}명 기준
          </small>
          <Link to="/admin/members">미납부자 명단 →</Link>
        </div>
      </div>
      <section className="admin-section-card proactive-recommendations">
        <div className="admin-section-card__head">
          <div>
            <h2>운영 추천</h2>
            <span className="section-subtitle">
              신청률·마감일·응답률을 분석해 지금 필요한 행동을 먼저 알려드립니다.
            </span>
          </div>
          <span className="proactive-count">
            {operationRecommendations.filter((x) => !x.sent).length}건 확인 필요
          </span>
        </div>
        <div className="admin-section-card__body">
          {recommendationMessage && (
            <div className="admin-action-message">{recommendationMessage}</div>
          )}
          {recommendationError && <div className="admin-form-error">{recommendationError}</div>}
          {!operationRecommendations.length ? (
            <div className="proactive-empty">
              <strong>현재 필요한 운영 조치가 없습니다.</strong>
              <span>이벤트와 설문의 참여 흐름을 계속 확인하고 있습니다.</span>
            </div>
          ) : (
            <div className="proactive-list">
              {operationRecommendations.map((item) => (
                <article
                  className={`proactive-item ${item.sent ? 'proactive-item--sent' : ''}`}
                  key={item.key}
                >
                  <div
                    className={`proactive-signal proactive-signal--${String(item.severity).toLowerCase()}`}
                  >
                    {item.sent
                      ? '성과 추적 중'
                      : item.severity === 'CRITICAL'
                        ? '마감 임박'
                        : '참여 저조'}
                  </div>
                  <div className="proactive-copy">
                    <div>
                      <span>{item.type === 'EVENT' ? '이벤트' : '설문'}</span>
                      <h3>{item.title}</h3>
                    </div>
                    <p>{item.reason}</p>
                    <div className="proactive-progress">
                      <div>
                        <i style={{ width: `${Math.min(100, item.rate)}%` }} />
                      </div>
                      <b>
                        {item.metricLabel} {item.rate}%
                      </b>
                      <span>
                        {item.currentCount}/{item.targetCount}명
                      </span>
                    </div>
                    {item.sent && (
                      <div className="proactive-result">
                        <span>
                          총 발송 <b>{item.sendCount}회</b>
                        </span>
                        <span>
                          최근 대상 <b>{item.recipientCount}명</b>
                        </span>
                        <span>
                          발송 당시 <b>{item.baselineCount}명</b>
                        </span>
                        <span>
                          최근 발송 후 증가 <b className="increase">+{item.increaseCount}명</b>
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="proactive-actions">
                    <Link to={item.targetUrl}>상세 보기</Link>
                    {!item.sent || item.canResend ? (
                      <button
                        className="admin-primary"
                        disabled={sending === item.key}
                        onClick={() => sendPromotion(item)}
                      >
                        {sending === item.key
                          ? '발송 중...'
                          : item.sent
                            ? '다시 알림 보내기'
                            : '미참여자에게 알림 보내기'}
                      </button>
                    ) : (
                      <>
                        <span>
                          {new Date(item.sentAt).toLocaleString('ko-KR', {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          최근 발송
                        </span>
                        <span>
                          {new Date(item.nextSendAt).toLocaleString('ko-KR', {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          부터 재발송 가능
                        </span>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <div className="admin-dashboard-main admin-dashboard-main--analytics">
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <div>
              <h2>납부 현황 / 수납 추이</h2>
              <span className="section-subtitle">최근 6일 · 누적 수납액</span>
            </div>
            <Link to="/admin/members">상세 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            <LineChart data={feeTrend} />
            <div className="chart-summary">
              <span>
                현재 누적 수납 <b>{fmtMoney(adminStats.monthlyRevenue)}</b>
              </span>
              <span>
                이번주 납부 인증 <b>+{adminStats.weeklyPaid}명</b>
              </span>
            </div>
          </div>
        </section>
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h2>납부자 vs 미납부자</h2>
            <Link to="/admin/members">명단 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            <Donut paid={adminStats.paidCount} unpaid={adminStats.unpaidCount} />
          </div>
        </section>
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h2>주요 일정</h2>
            <Link to="/admin/calendar">전체 일정 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            {upcoming.map((i) => (
              <Link className="admin-mini-row admin-mini-row--link" key={i.id} to="/admin/calendar">
                <StatusBadge tone={typeTone(i.type)}>
                  {i.type === 'EVENT'
                    ? '행사'
                    : i.type === 'SURVEY'
                      ? '설문'
                      : i.type === 'PAYMENT'
                        ? '회비'
                        : '일정'}
                </StatusBadge>
                <strong>{i.title}</strong>
                <span>
                  {new Date(i.startsAt).toLocaleDateString('ko-KR', {
                    month: '2-digit',
                    day: '2-digit',
                  })}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <div className="admin-grid-3 admin-dashboard-lower">
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <div>
              <h3>최근 상담 요청</h3>
              <span className="section-subtitle">이번주 +{adminStats.weeklyInquiries}건</span>
            </div>
            <Link to="/admin/inquiries">전체 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            {recentInquiries.map((q) => (
              <Link className="admin-mini-row admin-mini-row--link" to={q.to} key={q.id}>
                <StatusBadge
                  tone={
                    q.status === 'WAITING' ? 'orange' : q.status === 'CLOSED' ? 'green' : 'blue'
                  }
                >
                  {q.status === 'WAITING'
                    ? '답변 대기'
                    : q.status === 'CLOSED'
                      ? '완료'
                      : '진행 중'}
                </StatusBadge>
                <strong>{q.title}</strong>
                <span>{q.time}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h3>최근 공지사항</h3>
            <Link to="/admin/notices">전체 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            {notices.slice(0, 4).map((n) => (
              <Link
                className="admin-mini-row admin-mini-row--link"
                to={`/notices/${n.id}`}
                key={n.id}
              >
                <StatusBadge tone="blue">{n.category || '공지'}</StatusBadge>
                <strong>{n.title}</strong>
                <span>
                  {new Date(n.publishedAt).toLocaleDateString('ko-KR', {
                    month: '2-digit',
                    day: '2-digit',
                  })}
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h3>정원 사용률</h3>
            <Link to="/admin/events">전체 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            {capacityEvents.map((e) => (
              <div className="capacity-row" key={e.id}>
                <div>
                  <strong>{e.title}</strong>
                  <span>
                    {e.appliedCount}/{e.capacity}명
                  </span>
                </div>
                <div>
                  <i style={{ width: `${e.rate}%` }} />
                </div>
                <b>{e.rate}%</b>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="admin-grid-2 admin-dashboard-lower">
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h3>최근 운영 변경</h3>
            <Link to="/admin/activity">전체 보기 →</Link>
          </div>
          <div className="admin-section-card__body">
            {auditLog.slice(0, 5).map((log) => (
              <Link className="admin-audit-row" key={log.id} to={log.to}>
                <span>{log.time}</span>
                <strong>{log.action}</strong>
                <small>{log.actor}</small>
              </Link>
            ))}
          </div>
        </section>
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <h3>관리자 체크 포인트</h3>
            <Link to="/admin/events">관리 시작 →</Link>
          </div>
          <div className="admin-section-card__body">
            <div className="ops-check">
              <div>
                <b>
                  {events.filter((e) => e.capacity && e.appliedCount / e.capacity >= 0.8).length}
                </b>
                <span>정원 80% 이상 이벤트</span>
              </div>
              <div>
                <b>{recentInquiries.filter((q) => q.status === 'WAITING').length}</b>
                <span>답변 대기 상담</span>
              </div>
              <div>
                <b>{adminStats.unpaidCount}</b>
                <span>미납부 확인 필요</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  )
}
