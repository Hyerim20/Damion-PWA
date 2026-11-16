import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()
const keyOf = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const tone = (t) =>
  t === 'EVENT' ? 'blue' : t === 'SURVEY' ? 'orange' : t === 'PAYMENT' ? 'green' : 'gray'
export default function AdminCalendarPage() {
  const {
    calendarItems,
    loadCalendarMonth,
    addCalendarItem,
    updateCalendarItem,
    deleteCalendarItem,
  } = useAppState()
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(today)
  const [modal, setModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', startsAt: '', endsAt: '', type: 'MANUAL' })
  const y = month.getFullYear(),
    m = month.getMonth()
  const cells = useMemo(() => {
    const first = new Date(y, m, 1),
      start = new Date(y, m, 1 - first.getDay())
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }, [y, m])
  const byDay = useMemo(() => {
    const map = new Map()
    calendarItems.forEach((item) => {
      const d = new Date(item.startsAt)
      map.set(keyOf(d), [...(map.get(keyOf(d)) || []), item])
    })
    return map
  }, [calendarItems])
  const visible = byDay.get(keyOf(selected)) || []
  useEffect(() => {
    loadCalendarMonth(y, m + 1).catch(() => {})
  }, [y, m])
  const move = (delta) => {
    const next = new Date(y, m + delta, 1)
    setMonth(next)
    setSelected(
      next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth()
        ? today
        : new Date(next.getFullYear(), next.getMonth(), 1),
    )
  }
  const openAdd = () => {
    const local = new Date(selected.getTime() - selected.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16)
    setEditingId(null)
    setForm({ title: '', startsAt: local, endsAt: '', type: 'MANUAL' })
    setModal(true)
  }
  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      title: item.title,
      startsAt: new Date(
        new Date(item.startsAt).getTime() - new Date(item.startsAt).getTimezoneOffset() * 60000,
      )
        .toISOString()
        .slice(0, 16),
      endsAt: item.endsAt
        ? new Date(
            new Date(item.endsAt).getTime() - new Date(item.endsAt).getTimezoneOffset() * 60000,
          )
            .toISOString()
            .slice(0, 16)
        : '',
      type: item.type,
    })
    setModal(true)
  }
  const save = async (e) => {
    e.preventDefault()
    if (!form.title || !form.startsAt || saving) return
    setSaving(true)
    setError('')
    try {
      const data = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      }
      if (editingId) await updateCalendarItem(editingId, data)
      else await addCalendarItem(data)
      setModal(false)
      setEditingId(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <AdminShell title="일정 캘린더">
      <div className="admin-page-actions">
        <button className="admin-primary" onClick={openAdd}>
          <Plus size={13} /> 일정 추가
        </button>
      </div>
      <div className="admin-calendar-grid">
        <section className="admin-section-card">
          <div className="admin-section-card__head">
            <button className="admin-secondary" onClick={() => move(-1)}>
              <ChevronLeft size={14} />
            </button>
            <h2>
              {y}년 {m + 1}월
            </h2>
            <button className="admin-secondary" onClick={() => move(1)}>
              <ChevronRight size={14} />
            </button>
          </div>
          <div className="admin-section-card__body">
            <div className="calendar-legend">
              <span>
                <i className="cal-dot cal-dot--event" />
                이벤트
              </span>
              <span>
                <i className="cal-dot cal-dot--survey" />
                설문
              </span>
              <span>
                <i className="cal-dot cal-dot--payment" />
                회비
              </span>
              <span>
                <i className="cal-dot cal-dot--manual" />
                직접 일정
              </span>
            </div>
            <div className="admin-calendar-week">
              {['일', '월', '화', '수', '목', '금', '토'].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div className="admin-calendar-days">
              {cells.map((date, i) => {
                const items = byDay.get(keyOf(date)) || []
                const current = date.getMonth() === m
                return (
                  <button
                    key={`${keyOf(date)}-${i}`}
                    className={`${sameDay(date, selected) ? 'selected' : ''} ${current ? '' : 'other-month'}`}
                    onClick={() => {
                      setSelected(date)
                      if (!current) setMonth(new Date(date.getFullYear(), date.getMonth(), 1))
                    }}
                  >
                    <span>{date.getDate()}</span>
                    {items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className={`admin-calendar-entry admin-calendar-entry--${item.type.toLowerCase()}`}
                      >
                        {item.title}
                      </div>
                    ))}
                    {items.length > 3 && (
                      <div className="admin-calendar-more">+{items.length - 3}개</div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </section>
        <aside className="admin-section-card">
          <div className="admin-section-card__head">
            <h2>
              {selected.getMonth() + 1}월 {selected.getDate()}일 일정
            </h2>
            <button className="admin-secondary" onClick={openAdd}>
              + 추가
            </button>
          </div>
          <div className="admin-section-card__body">
            {visible.length ? (
              visible.map((x) => (
                <div className="admin-calendar-item" key={x.id}>
                  <StatusBadge tone={tone(x.type)}>{x.type}</StatusBadge>
                  <div>
                    <strong>{x.title}</strong>
                    <span>
                      {new Date(x.startsAt).toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {x.type === 'MANUAL' && (
                      <div className="admin-calendar-item-actions">
                        <button onClick={() => openEdit(x)}>수정</button>
                        <button
                          onClick={async () => {
                            if (!confirm('일정을 삭제할까요?')) return
                            try {
                              await deleteCalendarItem(x.id)
                            } catch (err) {
                              alert(err.message)
                            }
                          }}
                        >
                          삭제
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-calendar-empty">등록된 일정이 없습니다.</div>
            )}
          </div>
        </aside>
      </div>
      {modal && (
        <div className="admin-modal-backdrop" onClick={() => setModal(false)}>
          <form className="admin-modal" onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__head">
              <h2>{editingId ? '일정 수정' : '일정 추가'}</h2>
              <button type="button" onClick={() => setModal(false)}>
                <X size={17} />
              </button>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-field full">
                <label>일정 제목</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 학생회 정기회의"
                />
              </div>
              <div className="admin-form-field">
                <label>시작 일시</label>
                <input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label>종료 일시</label>
                <input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                />
              </div>
              <div className="admin-form-field full">
                <label>유형</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="MANUAL">일반 일정</option>
                  <option value="PAYMENT">회비 일정</option>
                </select>
              </div>
            </div>
            {error && <div className="admin-form-error">{error}</div>}
            <div className="admin-page-actions" style={{ marginTop: 14, marginBottom: 0 }}>
              <button type="button" className="admin-secondary" onClick={() => setModal(false)}>
                취소
              </button>
              <button className="admin-primary" disabled={saving}>
                {saving ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  )
}
