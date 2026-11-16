import { Link } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import { surveyLifecycle, surveyStatusLabel, surveyStatusTone } from '../../utils/surveyStatus'
import './AdminPages.css'

export default function AdminSurveysPage() {
  const { surveys, deleteSurvey } = useAppState()
  return (
    <AdminShell title="설문 관리">
      <div className="admin-page-actions">
        <Link className="admin-primary" to="/admin/surveys/new">
          + 설문 생성
        </Link>
      </div>
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <h2>설문 목록</h2>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>설문</th>
                <th>상태</th>
                <th>기간</th>
                <th>응답</th>
                <th>캘린더 연동</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {surveys.map((s) => {
                const status = surveyLifecycle(s)
                return (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.title}</strong>
                      <br />
                      <span>{s.subtitle}</span>
                    </td>
                    <td>
                      <StatusBadge tone={surveyStatusTone(status)}>
                        {surveyStatusLabel(status)}
                      </StatusBadge>
                    </td>
                    <td>
                      {new Date(s.startAt).toLocaleDateString('ko-KR')} ~{' '}
                      {new Date(s.endAt).toLocaleDateString('ko-KR')}
                    </td>
                    <td>{s.responses ?? 0}명</td>
                    <td>
                      <StatusBadge tone="blue">자동 연동</StatusBadge>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <Link to={`/admin/surveys/${s.id}/results`}>결과</Link>
                        <Link to={`/admin/surveys/${s.id}/edit`}>수정</Link>
                        <button
                          onClick={async () => {
                            if (!confirm('설문을 삭제할까요?')) return
                            try {
                              await deleteSurvey(s.id)
                            } catch (err) {
                              alert(err.message)
                            }
                          }}
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
