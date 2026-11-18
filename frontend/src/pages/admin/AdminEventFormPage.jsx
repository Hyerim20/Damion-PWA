import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import { compressEventImage } from '../../utils/imageCompression'
import './AdminPages.css'

const localDate = (iso) =>
  iso
    ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : ''
const initial = {
  title: '',
  summary: '',
  description: '',
  location: '',
  capacity: '',
  applyStartAt: '',
  applyEndAt: '',
  startAt: '',
  endAt: '',
  paidPrice: 0,
  unpaidPrice: 0,
  requireFeePaid: false,
  status: 'OPEN',
  badgeLabel: '참여자 모집',
  imageUrl: '/assets/home/event-mt.webp',
  refundPolicies: [
    { label: '행사 7일 전까지', rate: 100 },
    { label: '행사 3일 전까지', rate: 70 },
    { label: '이후', rate: 0 },
  ],
}

export default function AdminEventFormPage({ edit = false }) {
  const { id } = useParams()
  const nav = useNavigate()
  const { adminEvents, addEvent, updateEvent } = useAppState()
  const event = edit ? adminEvents.find((x) => x.id === Number(id)) : null
  const [saving, setSaving] = useState(false),
    [error, setError] = useState(''),
    [form, setForm] = useState(initial)
  useEffect(() => {
    if (event)
      setForm((prev) => ({
        ...prev,
        ...event,
        capacity: event.capacity ?? '',
        applyStartAt: localDate(event.applyStartAt),
        applyEndAt: localDate(event.applyEndAt),
        startAt: localDate(event.startAt),
        endAt: localDate(event.endAt),
      }))
  }, [event?.id])
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const save = async (ev) => {
    ev.preventDefault()
    if (!form.title.trim() || saving) return
    setSaving(true)
    setError('')
    try {
      const date = (value) => (value ? new Date(value).toISOString() : null)
      const data = {
        ...form,
        title: form.title.trim(),
        summary: form.summary || form.description || form.title,
        capacity: form.capacity === '' ? null : Number(form.capacity),
        paidPrice: Number(form.paidPrice || 0),
        unpaidPrice: Number(form.unpaidPrice || 0),
        applyStartAt: date(form.applyStartAt),
        applyEndAt: date(form.applyEndAt),
        startAt: date(form.startAt),
        endAt: date(form.endAt),
      }
      if (edit) await updateEvent(id, data)
      else await addEvent(data)
      nav('/admin/events')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }
  const updatePolicy = (index, key, value) =>
    setForm((prev) => ({
      ...prev,
      refundPolicies: prev.refundPolicies.map((rule, i) =>
        i === index ? { ...rule, [key]: value } : rule,
      ),
    }))
  return (
    <AdminShell title={edit ? '이벤트 수정' : '이벤트 등록'}>
      <form onSubmit={save}>
        <div className="admin-page-actions">
          <Link className="admin-secondary" to="/admin/events">
            취소
          </Link>
          <button className="admin-primary" disabled={saving}>
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
        {error && <div className="admin-form-error">{error}</div>}
        <section className="admin-section-card admin-form-card">
          <div className="admin-section-card__head">
            <h2>기본 정보</h2>
          </div>
          <div className="admin-section-card__body">
            <div className="admin-form-grid">
              <div className="admin-form-field full">
                <label>이벤트 제목</label>
                <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
              </div>
              <div className="admin-form-field full">
                <label>한 줄 소개</label>
                <input value={form.summary} onChange={(e) => set('summary', e.target.value)} />
              </div>
              <div className="admin-form-field full">
                <label>설명</label>
                <textarea
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>장소</label>
                <input value={form.location} onChange={(e) => set('location', e.target.value)} />
              </div>
              <div className="admin-form-field">
                <label>정원</label>
                <input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => set('capacity', e.target.value)}
                  placeholder="비우면 무제한"
                />
              </div>
              <div className="admin-form-field">
                <label>신청 시작</label>
                <input
                  type="datetime-local"
                  value={form.applyStartAt}
                  onChange={(e) => set('applyStartAt', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>신청 마감</label>
                <input
                  type="datetime-local"
                  value={form.applyEndAt}
                  onChange={(e) => set('applyEndAt', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>행사 시작</label>
                <input
                  type="datetime-local"
                  value={form.startAt}
                  onChange={(e) => set('startAt', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>행사 종료</label>
                <input
                  type="datetime-local"
                  value={form.endAt}
                  onChange={(e) => set('endAt', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>납부자 금액</label>
                <input
                  type="number"
                  value={form.paidPrice}
                  onChange={(e) => set('paidPrice', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>미납부자 금액</label>
                <input
                  type="number"
                  value={form.unpaidPrice}
                  onChange={(e) => set('unpaidPrice', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label>상태</label>
                <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                  <option value="SCHEDULED">신청 예정(날짜 자동)</option>
                  <option value="OPEN">신청 가능</option>
                  <option value="ALWAYS">상시 진행</option>
                  <option value="CLOSED">마감</option>
                </select>
              </div>
              <div className="admin-form-field">
                <label>카드 배지</label>
                <input
                  value={form.badgeLabel}
                  onChange={(e) => set('badgeLabel', e.target.value)}
                />
              </div>
              <div className="admin-form-field full">
                <label>참여 정책</label>
                <select
                  value={form.requireFeePaid ? 'fee' : 'all'}
                  onChange={(e) => set('requireFeePaid', e.target.value === 'fee')}
                >
                  <option value="all">누구나 참여</option>
                  <option value="fee">회비 납부자만 참여</option>
                </select>
              </div>
              <div className="admin-form-field full">
                <label>썸네일 이미지</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setError('')
                    try {
                      set('imageUrl', await compressEventImage(file))
                    } catch (err) {
                      setError(err.message)
                      e.target.value = ''
                    }
                  }}
                />
                {form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="미리보기"
                    style={{
                      width: 180,
                      height: 100,
                      objectFit: 'cover',
                      borderRadius: 10,
                      border: '1px solid #dfe5ed',
                    }}
                  />
                )}
                <input
                  value={
                    form.imageUrl?.startsWith('data:')
                      ? '업로드 이미지 사용 중 · 자동 압축 완료'
                      : form.imageUrl
                  }
                  onChange={(e) => set('imageUrl', e.target.value)}
                  disabled={form.imageUrl?.startsWith('data:')}
                  placeholder="또는 /assets/... 경로 입력"
                />
                <small>사진은 최대 1280px, 약 900KB 이하로 자동 최적화됩니다.</small>
              </div>
            </div>
            <div className="admin-save-message" style={{ marginTop: 12 }}>
              신청 예정·신청 가능·마감 상태는 신청 시작/마감 시각에 맞춰 자동으로 바뀝니다. 상시
              진행과 수동 마감은 자동 변경되지 않습니다.
            </div>
          </div>
        </section>
        <section className="admin-section-card admin-form-card" style={{ marginTop: 10 }}>
          <div className="admin-section-card__head">
            <h2>환불 Rule</h2>
          </div>
          <div className="admin-section-card__body">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>기준</th>
                  <th>환불율</th>
                </tr>
              </thead>
              <tbody>
                {form.refundPolicies.map((rule, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        value={rule.label}
                        onChange={(e) => updatePolicy(i, 'label', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={rule.rate}
                        onChange={(e) => updatePolicy(i, 'rate', Number(e.target.value))}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </form>
    </AdminShell>
  )
}
