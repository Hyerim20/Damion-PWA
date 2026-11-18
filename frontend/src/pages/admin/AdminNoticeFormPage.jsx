import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
export default function AdminNoticeFormPage({ edit = false }) {
  const { id } = useParams()
  const nav = useNavigate()
  const { notices, addNotice, updateNotice } = useAppState()
  const target = edit ? notices.find((n) => n.id === Number(id)) : null
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    category: '공지',
    pinned: false,
    title: '',
    content: '',
    imageUrl: '',
  })
  useEffect(() => {
    if (target) setForm({ ...form, ...target })
  }, [target?.id])
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const save = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || saving) return
    setSaving(true)
    setError('')
    try {
      if (edit) await updateNotice(id, form)
      else await addNotice(form)
      nav('/admin/notices')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <AdminShell title={edit ? '공지 수정' : '공지 등록'}>
      <form onSubmit={save}>
        <div className="admin-page-actions">
          <Link className="admin-secondary" to="/admin/notices">
            취소
          </Link>
          <button className="admin-primary" disabled={saving}>
            {saving ? '게시 중...' : '게시'}
          </button>
        </div>
        {error && <div className="admin-form-error">{error}</div>}
        <section className="admin-section-card admin-form-card">
          <div className="admin-section-card__body" style={{ paddingTop: 18 }}>
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label>유형</label>
                <select value={form.category} onChange={(e) => set('category', e.target.value)}>
                  <option>공지</option>
                  <option>행사</option>
                  <option>회비</option>
                  <option>일정</option>
                </select>
              </div>
              <div className="admin-form-field">
                <label>상단 고정</label>
                <select
                  value={form.pinned ? 'Y' : 'N'}
                  onChange={(e) => set('pinned', e.target.value === 'Y')}
                >
                  <option value="N">고정하지 않음</option>
                  <option value="Y">상단 고정</option>
                </select>
              </div>
              <div className="admin-form-field full">
                <label>제목</label>
                <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
              </div>
              <div className="admin-form-field full">
                <label>내용</label>
                <textarea
                  value={form.content}
                  onChange={(e) => set('content', e.target.value)}
                  required
                />
              </div>
              <div className="admin-form-field full">
                <label>대표 이미지</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const reader = new FileReader()
                    reader.onload = () => set('imageUrl', String(reader.result))
                    reader.readAsDataURL(file)
                  }}
                />
                {form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="미리보기"
                    style={{
                      width: 220,
                      height: 120,
                      objectFit: 'cover',
                      borderRadius: 10,
                      border: '1px solid #dfe5ed',
                    }}
                  />
                )}
              </div>
            </div>
            <div className="admin-save-message" style={{ marginTop: 12 }}>
              게시 즉시 사용자 공지 목록과 메인 공지 카드에 반영되고 사용자에게 새 공지 알림이
              생성됩니다.
            </div>
          </div>
        </section>
      </form>
    </AdminShell>
  )
}
