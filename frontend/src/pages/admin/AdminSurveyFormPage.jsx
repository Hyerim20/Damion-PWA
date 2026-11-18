import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import { compressSurveyOptionImage } from '../../utils/imageCompression'
import './AdminPages.css'

const localDate = (iso) =>
  iso
    ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : ''
const initial = {
  title: '',
  subtitle: '',
  startAt: '',
  endAt: '',
  question: '',
  options: '가평\n춘천\n양평\n대성리',
  optionImages: [],
}

export default function AdminSurveyFormPage({ edit = false }) {
  const { id } = useParams(),
    nav = useNavigate()
  const { surveys, addSurvey, updateSurvey } = useAppState()
  const target = edit ? surveys.find((s) => s.id === Number(id)) : null
  const [saving, setSaving] = useState(false),
    [imageLoading, setImageLoading] = useState(false),
    [error, setError] = useState(''),
    [form, setForm] = useState(initial)
  useEffect(() => {
    if (target) {
      const question = target.questions?.[0]
      setForm({
        title: target.title,
        subtitle: target.subtitle,
        startAt: localDate(target.startAt),
        endAt: localDate(target.endAt),
        question: question?.title || '',
        options: (question?.options || []).join('\n'),
        optionImages: question?.optionImages || [],
      })
    }
  }, [target?.id])
  const options = useMemo(
    () =>
      form.options
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
    [form.options],
  )
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const setImage = (index, value) =>
    setForm((prev) => {
      const optionImages = [...(prev.optionImages || [])]
      optionImages[index] = value
      return { ...prev, optionImages }
    })
  const uploadImage = async (index, file) => {
    if (!file) return
    setError('')
    setImageLoading(true)
    try {
      setImage(index, await compressSurveyOptionImage(file))
    } catch (err) {
      setError(err.message)
    } finally {
      setImageLoading(false)
    }
  }
  const save = async (e) => {
    e.preventDefault()
    if (!form.title || !form.startAt || !form.endAt || saving || imageLoading) return
    setSaving(true)
    setError('')
    try {
      const data = {
        title: form.title,
        subtitle: form.subtitle,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        questions: [
          {
            id: 1,
            type: 'single',
            title: form.question || '의견을 선택해 주세요.',
            options,
            optionImages: options.map((_, index) => form.optionImages?.[index] || null),
          },
        ],
      }
      if (edit) await updateSurvey(id, data)
      else await addSurvey(data)
      nav('/admin/surveys')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <AdminShell title={edit ? '설문 수정' : '설문 생성'}>
      <form onSubmit={save}>
        <div className="admin-page-actions">
          <Link className="admin-secondary" to="/admin/surveys">
            취소
          </Link>
          <button className="admin-primary" disabled={saving || imageLoading}>
            {imageLoading ? '이미지 처리 중...' : saving ? '저장 중...' : '저장'}
          </button>
        </div>
        {error && <div className="admin-form-error">{error}</div>}
        <section className="admin-section-card admin-form-card">
          <div className="admin-section-card__body" style={{ paddingTop: 18 }}>
            <div className="admin-form-grid">
              <div className="admin-form-field full">
                <label>설문 제목</label>
                <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
              </div>
              <div className="admin-form-field full">
                <label>설명</label>
                <textarea value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
              </div>
              <div className="admin-form-field">
                <label>설문 시작</label>
                <input
                  type="datetime-local"
                  value={form.startAt}
                  onChange={(e) => set('startAt', e.target.value)}
                  required
                />
              </div>
              <div className="admin-form-field">
                <label>설문 마감</label>
                <input
                  type="datetime-local"
                  value={form.endAt}
                  onChange={(e) => set('endAt', e.target.value)}
                  required
                />
              </div>
              <div className="admin-form-field full">
                <label>질문 1</label>
                <input value={form.question} onChange={(e) => set('question', e.target.value)} />
              </div>
              <div className="admin-form-field full">
                <label>선택지 · 한 줄에 하나</label>
                <textarea value={form.options} onChange={(e) => set('options', e.target.value)} />
              </div>
              <div className="admin-form-field full">
                <label>선택지 사진 · 선택 사항</label>
                <div className="admin-survey-image-list">
                  {options.map((option, index) => (
                    <div className="admin-survey-image-row" key={`${option}-${index}`}>
                      <strong>{option}</strong>
                      {form.optionImages?.[index] ? (
                        <img src={form.optionImages[index]} alt={`${option} 미리보기`} />
                      ) : (
                        <div className="admin-survey-image-empty">사진 없음</div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => uploadImage(index, e.target.files?.[0])}
                      />
                      {form.optionImages?.[index] && (
                        <button
                          type="button"
                          className="admin-secondary"
                          onClick={() => setImage(index, null)}
                        >
                          삭제
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <small>
                  과잠 디자인처럼 비교가 필요한 설문은 각 선택지에 사진을 넣을 수 있습니다. 사진은
                  자동 압축됩니다.
                </small>
              </div>
            </div>
            <div className="admin-save-message" style={{ marginTop: 12 }}>
              설문 기간에는 문항과 사진이 표시되고, 마감 후에는 사진과 함께 투표 결과가 공개됩니다.
            </div>
          </div>
        </section>
      </form>
    </AdminShell>
  )
}
