import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { getJson, postJson } from '../../api/http'
import './AdminPages.css'

const modeInfo = {
  NORMAL: { label: '정상 운영', tone: 'green', description: '모든 요청을 바로 처리하고 있습니다.' },
  BUSY: {
    label: '혼잡 대응',
    tone: 'orange',
    description: '입장 속도를 낮춰 서버와 데이터베이스를 보호합니다.',
  },
  CRITICAL: {
    label: '보호 모드',
    tone: 'red',
    description: '신규 입장을 잠시 멈추고 이미 들어온 사용자를 먼저 처리합니다.',
  },
  RECOVERY: {
    label: '회복 중',
    tone: 'blue',
    description: '처리량을 단계적으로 높이며 정상 상태로 돌아가고 있습니다.',
  },
}

export default function AdminOperationsPage() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [history, setHistory] = useState([]),
    [demoBusy, setDemoBusy] = useState(false)
  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const d = await getJson('/admin/operations', true)
        if (active) {
          setData(d)
          setError('')
          setHistory((h) => [...h.slice(-29), Number(d.requestsPerSecond || 0)])
        }
      } catch (e) {
        if (active) setError(e.message)
      }
    }
    load()
    const timer = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])
  const setDemo = async (mode) => {
    setDemoBusy(true)
    try {
      setData(await postJson('/admin/operations/demo-mode', { mode }, true))
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setDemoBusy(false)
    }
  }
  const points = useMemo(() => {
    const top = Math.max(...history, 1)
    return history
      .map((v, i) => `${(i * 600) / Math.max(history.length - 1, 1)},${150 - (v / top) * 140}`)
      .join(' ')
  }, [history])
  const mode = data ? (modeInfo[data.mode] ?? modeInfo.NORMAL) : modeInfo.NORMAL
  const metrics = data
    ? [
        ['requestsPerSecond', '초당 요청', '현재 서버로 들어오는 요청량'],
        ['averageMs', '평균 응답 시간', '최근 요청의 평균 처리 속도(ms)'],
        ['waiting', '트래픽 입장 대기', '서버 보호 대기실의 현재 인원'],
        ['admissionsPerSecond', '초당 입장 한도', '현재 모드에서 허용하는 입장 수'],
        ['eventWaitlist', '이벤트 대기자', '정원 초과로 순번을 받은 신청자'],
        ['paymentRequired', '결제 대기', '자리를 받은 뒤 결제를 기다리는 신청자'],
        ['pendingPayments', '결제 확인 중', '승인 결과를 자동 재확인하는 주문'],
        ['reviewPayments', '결제 수동 확인', '자동 확인 한도를 넘은 주문'],
        ['outboxPending', '알림 발송 대기', '재시도 가능한 알림 작업'],
        ['outboxDead', '알림 확인 필요', '재시도 한도를 넘은 알림'],
        ['automationAttention', '능동 주의 조치', '신청률·트래픽 상태에 따라 실행한 주의 조치'],
      ]
    : []
  return (
    <AdminShell title="서비스 운영 현황">
      <section
        className={`ops-mode-banner ops-mode-banner--${data?.mode?.toLowerCase() || 'normal'}`}
      >
        <div>
          <span>실시간 서버 상태</span>
          <h1>{mode.label}</h1>
          <p>{mode.description}</p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          <StatusBadge tone={mode.tone}>
            {data?.demoForced ? '발표 데모 고정' : '5초마다 자동 갱신'}
          </StatusBadge>
          <button
            className="admin-secondary"
            disabled={demoBusy}
            onClick={() => setDemo('CRITICAL')}
          >
            대기 화면 데모
          </button>
          <button
            className="admin-secondary"
            disabled={demoBusy || !data?.demoForced}
            onClick={() => setDemo('AUTO')}
          >
            자동 모드 복귀
          </button>
        </div>
      </section>
      {error && (
        <p className="admin-error-message" role="alert">
          {error}
        </p>
      )}
      {data && (
        <>
          <div className="ops-metric-grid">
            {metrics.map(([key, label, description]) => (
              <section className="admin-section-card ops-metric" key={key}>
                <span>{label}</span>
                <strong>
                  {Number(data[key] || 0).toFixed(
                    key === 'averageMs' || key === 'requestsPerSecond' ? 1 : 0,
                  )}
                </strong>
                <small>{description}</small>
              </section>
            ))}
          </div>
          <div className="ops-lower-grid">
            <section className="admin-section-card">
              <div className="admin-section-card__head">
                <div>
                  <h2>요청량 추이</h2>
                  <p>최근 30회 측정값입니다.</p>
                </div>
              </div>
              <div className="admin-section-card__body">
                <svg
                  className="ops-chart"
                  viewBox="0 0 600 160"
                  role="img"
                  aria-label="최근 초당 요청 수"
                >
                  <line x1="0" y1="150" x2="600" y2="150" />
                  <line x1="0" y1="80" x2="600" y2="80" />
                  <polyline
                    fill="none"
                    stroke="#1769e0"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                </svg>
              </div>
            </section>
            <section className="admin-section-card">
              <div className="admin-section-card__head">
                <div>
                  <h2>자동 대응 순서</h2>
                  <p>관리자가 새로고침하지 않아도 동작합니다.</p>
                </div>
              </div>
              <div className="admin-section-card__body ops-flow">
                <div>
                  <b>1</b>
                  <span>
                    <strong>부하 감지</strong>응답 시간과 초당 요청 측정
                  </span>
                </div>
                <div>
                  <b>2</b>
                  <span>
                    <strong>대기실 전환</strong>입장량을 줄여 핵심 기능 보호
                  </span>
                </div>
                <div>
                  <b>3</b>
                  <span>
                    <strong>자동 회복</strong>안정되면 허용량을 단계적으로 복원
                  </span>
                </div>
              </div>
            </section>
          </div>
          <section className="admin-section-card ops-actions">
            <div className="admin-section-card__head">
              <div>
                <h2>능동 운영 기록</h2>
                <p>시스템이 감지한 조건과 자동 조치 결과입니다.</p>
              </div>
              <StatusBadge tone="blue">감지 → 판단 → 조치</StatusBadge>
            </div>
            <div className="admin-section-card__body">
              {(data.automationActions ?? []).length === 0 ? (
                <div className="admin-calendar-empty">아직 실행된 자동 조치가 없습니다.</div>
              ) : (
                (data.automationActions ?? []).map((action) => (
                  <Link
                    className={`ops-action ops-action--${String(action.severity).toLowerCase()}`}
                    to={action.targetUrl || '/admin/operations'}
                    key={action.id}
                  >
                    <i />
                    <div>
                      <strong>{action.title}</strong>
                      <p>
                        <b>판단 근거</b> {action.triggerReason}
                      </p>
                      <p>
                        <b>자동 조치</b> {action.actionTaken}
                      </p>
                    </div>
                    <time>{new Date(action.createdAt).toLocaleString('ko-KR')}</time>
                  </Link>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </AdminShell>
  )
}
