import { useState } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'
export default function AdminSettingsPage() {
  const { adminProfile, updateAdminSettings } = useAppState()
  const [form, setForm] = useState(adminProfile)
  const [saved, setSaved] = useState(false)
  const save = () => {
    updateAdminSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }
  return (
    <AdminShell title="설정">
      <section className="admin-section-card admin-form-card">
        <div className="admin-section-card__head">
          <h2>관리자 계정</h2>
        </div>
        <div className="admin-section-card__body">
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label>관리자 이름</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="admin-form-field">
              <label>이메일</label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="admin-form-field full">
              <label>알림 설정</label>
              <select
                value={form.notificationMode}
                onChange={(e) => setForm({ ...form, notificationMode: e.target.value })}
              >
                <option value="ALL">중요 알림 모두 받기</option>
                <option value="INQUIRY_PAYMENT">문의/결제 알림만 받기</option>
                <option value="NONE">관리자 알림 끄기</option>
              </select>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 8,
              marginTop: 12,
            }}
          >
            {saved && <span className="admin-save-message">저장되었습니다.</span>}
            <button className="admin-primary" onClick={save}>
              저장
            </button>
          </div>
        </div>
      </section>
    </AdminShell>
  )
}
