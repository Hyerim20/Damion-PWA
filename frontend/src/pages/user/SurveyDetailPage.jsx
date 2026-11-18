import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import { useAppState } from '../../state/AppStateContext'
import { surveyApi } from '../../api/surveyApi'
import { surveyLifecycle } from '../../utils/surveyStatus'
import './UserPages.css'
import './SurveyPages.css'

export default function SurveyDetailPage() {
  const { id } = useParams(),
    nav = useNavigate()
  const { session, surveys, submitSurvey } = useAppState()
  const survey = useMemo(() => surveys.find((x) => x.id === Number(id)), [id, surveys])
  const [answers, setAnswers] = useState({}),
    [results, setResults] = useState(null),
    [resultError, setResultError] = useState('')
  const status = surveyLifecycle(survey)
  useEffect(() => {
    if (status !== 'CLOSED' || !survey) return
    let live = true
    surveyApi
      .publicResults(survey.id)
      .then((data) => {
        if (live) setResults(data)
      })
      .catch((e) => {
        if (live) setResultError(e.message)
      })
    return () => {
      live = false
    }
  }, [status, survey?.id])
  if (!survey)
    return (
      <UserPageShell compact>
        <PageTitle title="설문" backTo="/surveys" />
        <section className="content-card">
          <div className="content-card__body">
            <p>설문 정보를 불러오지 못했습니다.</p>
          </div>
        </section>
      </UserPageShell>
    )
  const complete =
    survey.questions.length > 0 && Object.keys(answers).length === survey.questions.length
  const submit = async () => {
    if (status !== 'OPEN' || !complete) return
    if (!session.loggedIn) {
      nav('/login')
      return
    }
    try {
      await submitSurvey(survey.id, answers)
      nav('/surveys/complete')
    } catch (e) {
      alert(e.message)
    }
  }
  const rows = survey.questions.flatMap((q) => {
    const counts = results?.counts?.[String(q.id)] ?? {},
      total = Object.values(counts).reduce((a, b) => a + b, 0)
    return (q.options ?? []).map((option, index) => ({
      questionId: q.id,
      option,
      image: q.optionImages?.[index],
      count: counts[option] ?? 0,
      percent: total ? Math.round(((counts[option] ?? 0) * 1000) / total) / 10 : 0,
    }))
  })
  return (
    <UserPageShell compact>
      <PageTitle
        title={status === 'OPEN' ? '설문 참여' : status === 'CLOSED' ? '설문 결과' : '설문 안내'}
        backTo="/surveys"
      />
      <section className="content-card survey-detail">
        {status === 'SCHEDULED' && (
          <div className="survey-detail__intro">
            <h1>{survey.title}</h1>
            <p>{survey.subtitle}</p>
            <dl>
              <div>
                <dt>참여 시작</dt>
                <dd>{new Date(survey.startAt).toLocaleString('ko-KR')}</dd>
              </div>
              <div>
                <dt>참여 마감</dt>
                <dd>{new Date(survey.endAt).toLocaleString('ko-KR')}</dd>
              </div>
            </dl>
            <button className="secondary-btn" onClick={() => nav('/surveys')}>
              목록으로
            </button>
          </div>
        )}
        {status === 'OPEN' && (
          <>
            <div className="survey-detail__questions">
              {survey.questions.map((q, idx) => {
                const visual = q.optionImages?.some(Boolean)
                return (
                  <div className="survey-question" key={q.id}>
                    <strong>
                      Q{idx + 1}. {q.title}
                    </strong>
                    <div className={`survey-options ${visual ? 'survey-options--visual' : ''}`}>
                      {q.options.map((opt, index) => (
                        <label className={answers[q.id] === opt ? 'active' : ''} key={opt}>
                          {q.optionImages?.[index] && (
                            <img
                              className="survey-option__image"
                              src={q.optionImages[index]}
                              alt={`${opt} 디자인`}
                            />
                          )}
                          <span className="survey-option__choice">
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              checked={answers[q.id] === opt}
                              onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                            />
                            <span>{opt}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="survey-detail__actions">
              <button className="secondary-btn" onClick={() => nav('/surveys')}>
                나중에 하기
              </button>
              <button
                className={`primary-btn ${complete ? '' : 'disabled-link'}`}
                onClick={submit}
                disabled={!complete}
              >
                제출하기
              </button>
            </div>
          </>
        )}
        {status === 'CLOSED' && (
          <div className="survey-results">
            <div className="survey-results__head">
              <h1>{survey.title}</h1>
              <p>{survey.subtitle}</p>
              <strong>총 {results?.totalResponses ?? survey.responses ?? 0}명 참여</strong>
            </div>
            {resultError && (
              <p className="survey-results__error" role="alert">
                {resultError}
              </p>
            )}
            {!results && !resultError && (
              <p className="survey-results__loading">결과를 불러오고 있습니다.</p>
            )}
            {results && (
              <div className="survey-result-list">
                {survey.questions.map((q) => (
                  <section key={q.id}>
                    <h2>{q.title}</h2>
                    {rows
                      .filter((row) => row.questionId === q.id)
                      .map((row) => (
                        <div className="survey-result-row" key={row.option}>
                          {row.image && (
                            <img
                              className="survey-result-row__image"
                              src={row.image}
                              alt={`${row.option} 디자인`}
                            />
                          )}
                          <div>
                            <span>{row.option}</span>
                            <b>
                              {row.percent}% · {row.count}명
                            </b>
                          </div>
                          <div>
                            <i style={{ width: `${row.percent}%` }} />
                          </div>
                        </div>
                      ))}
                  </section>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </UserPageShell>
  )
}
