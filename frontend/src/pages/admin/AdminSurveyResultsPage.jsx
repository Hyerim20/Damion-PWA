import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import { surveyApi } from '../../api/surveyApi'
import { surveyLifecycle, surveyStatusLabel } from '../../utils/surveyStatus'
import './AdminPages.css'
export default function AdminSurveyResultsPage() {
  const { id } = useParams()
  const { surveys } = useAppState()
  const s = surveys.find((x) => x.id === Number(id)) ?? surveys[0]
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const status = surveyLifecycle(s)
  useEffect(() => {
    surveyApi
      .adminResults(id)
      .then(setData)
      .catch((e) => setError(e.message))
  }, [id, s?.responses])
  const rows = useMemo(() => {
    if (!s?.questions?.length) return []
    return s.questions.flatMap((q) => {
      const counts = data?.counts?.[String(q.id)] ?? {}
      const total = Object.values(counts).reduce((a, b) => a + b, 0) || 0
      return (q.options ?? []).map((opt) => ({
        question: q.title,
        option: opt,
        count: counts[opt] ?? 0,
        percent: total ? Math.round(((counts[opt] ?? 0) * 1000) / total) / 10 : 0,
      }))
    })
  }, [s, data])
  return (
    <AdminShell title="설문 결과">
      <div className="admin-grid-3">
        <div className="admin-section-card admin-kpi">
          <span>설문</span>
          <strong style={{ fontSize: 18 }}>{s?.title}</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>실제 DB 응답</span>
          <strong>{data?.totalResponses ?? 0}명</strong>
        </div>
        <div className="admin-section-card admin-kpi">
          <span>상태</span>
          <strong style={{ fontSize: 18 }}>{surveyStatusLabel(status)}</strong>
        </div>
      </div>
      {error && (
        <div
          className="admin-section-card"
          style={{ padding: 12, color: '#b42318', marginTop: 10 }}
        >
          {error}
        </div>
      )}
      <section className="admin-section-card" style={{ marginTop: 10 }}>
        <div className="admin-section-card__head">
          <h2>응답 결과</h2>
        </div>
        <div className="admin-section-card__body">
          {rows.length === 0 ? (
            <div className="admin-calendar-empty">아직 저장된 응답이 없습니다.</div>
          ) : (
            <div className="survey-result-bars">
              {rows.map((x, i) => (
                <div key={`${x.question}-${x.option}-${i}`} title={x.question}>
                  <span>{x.option}</span>
                  <div>
                    <i style={{ width: `${x.percent}%` }} />
                  </div>
                  <b>
                    {x.percent}% · {x.count}명
                  </b>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  )
}
