import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
const empty = {
  date: new Date().toISOString().slice(0, 10),
  category: '운영',
  title: '',
  income: 0,
  expense: 0,
  proof: false,
}
export default function AdminSpendingPage() {
  const { spending, addSpending, updateSpending, deleteSpending } = useAppState()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const open = (x) => {
    setEditing(x?.id ?? 'new')
    setForm(x ? { ...x, date: new Date(x.date).toISOString().slice(0, 10) } : empty)
  }
  const save = async (e) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const data = {
        ...form,
        date: new Date(`${form.date}T12:00:00`).toISOString(),
        income: Number(form.income || 0),
        expense: Number(form.expense || 0),
      }
      if (editing === 'new') await addSpending(data)
      else await updateSpending(editing, data)
      setEditing(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <AdminShell title="학생회비 사용 내역 관리">
      <div className="admin-page-actions">
        <button className="admin-primary" onClick={() => open()}>
          + 사용 내역 등록
        </button>
      </div>
      <section className="admin-section-card">
        <div className="admin-section-card__head">
          <h2>공개 내역</h2>
          <Link to="/spending">사용자 화면 보기 →</Link>
        </div>
        <div className="admin-section-card__body admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>날짜</th>
                <th>분류</th>
                <th>내용</th>
                <th>수입</th>
                <th>지출</th>
                <th>증빙</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {spending.map((x) => (
                <tr key={x.id}>
                  <td>{new Date(x.date).toLocaleDateString('ko-KR')}</td>
                  <td>{x.category}</td>
                  <td>
                    <strong>{x.title}</strong>
                  </td>
                  <td>{x.income ? Number(x.income).toLocaleString() : '-'}</td>
                  <td>{x.expense ? Number(x.expense).toLocaleString() : '-'}</td>
                  <td>{x.proof ? '등록' : '-'}</td>
                  <td>
                    <div className="admin-table-actions">
                      <button onClick={() => open(x)}>수정</button>
                      <button
                        onClick={async () => {
                          if (!confirm('사용 내역을 삭제할까요?')) return
                          try {
                            await deleteSpending(x.id)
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
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editing && (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <form className="admin-modal" onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__head">
              <h2>{editing === 'new' ? '사용 내역 등록' : '사용 내역 수정'}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X size={17} />
              </button>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label>날짜</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label>분류</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>행사</option>
                  <option>복지</option>
                  <option>운영</option>
                  <option>회비</option>
                  <option>홍보</option>
                </select>
              </div>
              <div className="admin-form-field full">
                <label>내용</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="admin-form-field">
                <label>수입</label>
                <input
                  type="number"
                  value={form.income}
                  onChange={(e) => setForm({ ...form, income: e.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label>지출</label>
                <input
                  type="number"
                  value={form.expense}
                  onChange={(e) => setForm({ ...form, expense: e.target.value })}
                />
              </div>
              <div className="admin-form-field full">
                <label>
                  <input
                    type="checkbox"
                    checked={form.proof}
                    onChange={(e) => setForm({ ...form, proof: e.target.checked })}
                  />{' '}
                  증빙 등록됨
                </label>
              </div>
            </div>
            {error && <div className="admin-form-error">{error}</div>}
            <div className="admin-page-actions" style={{ marginTop: 14, marginBottom: 0 }}>
              <button type="button" className="admin-secondary" onClick={() => setEditing(null)}>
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
