import { useRef, useState } from 'react'
import { Download, UploadCloud } from 'lucide-react'
import AdminShell from '../../components/admin/AdminShell'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppState } from '../../state/AppStateContext'
import './AdminPages.css'

const clean = s => String(s ?? '').trim().replace(/^"|"$/g, '')

function parseCsv(text) {
  const lines = text.replace(/^\ufeff/, '').split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return []
  const header = lines[0].split(',').map(clean)
  const idx = names => header.findIndex(h => names.includes(h.replace(/\s/g, '')))
  const si = idx(['학번', 'student_id', 'studentId'])
  const ni = idx(['이름', 'name'])
  const pi = idx(['전화번호', 'phone'])
  const yi = idx(['납부', 'paid', 'payment'])
  if ([si, ni, pi, yi].some(i => i < 0)) throw new Error('필수 컬럼: 학번, 이름, 전화번호, 납부')
  return lines.slice(1).map(line => {
    const c = line.split(',').map(clean)
    return { studentId: c[si], name: c[ni], phone: c[pi], paid: c[yi], verified: true }
  }).filter(r => r.studentId && r.name)
}

function downloadCsv(members) {
  const rows = [['학번', '이름', '전화번호', '납부', '인증'], ...members.map(m => [m.studentId, m.name, m.phone, m.paid ? 'y' : 'n', m.verified ? 'y' : 'n'])]
  const csv = '\ufeff' + rows.map(r => r.join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'damoim-fee-members.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminMembersPage() {
  const { adminMembers, adminStats, uploadFeeMembers, updateMember } = useAppState()
  const input = useRef(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const processFile = async file => {
    if (!file) return
    setError('')
    try {
      const uploaded = await uploadFeeMembers(file)
      setResult({ total: uploaded.total, paid: uploaded.paid, unpaid: uploaded.unpaid, matched: uploaded.matchedUsers, unmatched: uploaded.unmatchedUsers, errorRows: uploaded.errorRows })
    } catch (err) {
      setError(err.message)
      setResult(null)
    }
  }

  const onFile = e => {
    processFile(e.target.files?.[0])
    e.target.value = ''
  }

  return <AdminShell title="회원 / 회비 관리">
    <div className="admin-grid-4">
      <div className="admin-section-card admin-kpi"><span>전체 명단</span><strong>{(adminStats.paidCount + adminStats.unpaidCount).toLocaleString()}명</strong></div>
      <div className="admin-section-card admin-kpi"><span>납부자</span><strong className="success-highlight">{adminStats.paidCount.toLocaleString()}명</strong><small className="kpi-delta">이번주 +{adminStats.weeklyPaid}명</small></div>
      <div className="admin-section-card admin-kpi"><span>미납부자</span><strong className="red-highlight">{adminStats.unpaidCount.toLocaleString()}명</strong></div>
      <div className="admin-section-card admin-kpi"><span>납부율</span><strong>{adminStats.paymentRate}%</strong></div>
    </div>

    <section className="admin-section-card" style={{ marginTop: 10 }}>
      <div className="admin-section-card__head">
        <h2>재학생 · 회비 통합 명단 CSV 업로드</h2>
        <button className="admin-secondary" onClick={() => downloadCsv(adminMembers)}><Download size={12}/> 현재 명단 다운로드</button>
      </div>
      <div className="admin-section-card__body">
        <input ref={input} type="file" accept=".csv,text/csv" onChange={onFile} hidden/>
        <div className="admin-upload-box"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); processFile(e.dataTransfer.files?.[0]) }}>
          <UploadCloud size={28}/>
          <strong>CSV 파일을 드래그하거나 파일을 선택하세요.</strong>
          <p>재학생 전체를 포함해 주세요. 필수 컬럼: 학번, 이름, 전화번호, 납부 · y=납부자 / n=미납부자</p>
          <button className="admin-primary" onClick={() => input.current?.click()}>파일 선택</button>
        </div>
        {error && <div className="admin-error-message" style={{ marginTop: 10 }}>{error}</div>}
        {result && <div className="admin-csv-result">
          <div><strong>{result.total}</strong><span>총 레코드</span></div>
          <div><strong className="success-highlight">{result.paid}</strong><span>납부자</span></div>
          <div><strong className="red-highlight">{result.unpaid}</strong><span>미납부자</span></div>
          <div><strong>{result.matched}</strong><span>가입자 매칭</span></div>
        </div>}
      </div>
    </section>

    <section className="admin-section-card" style={{ marginTop: 10 }}>
      <div className="admin-section-card__head"><h2>학생 인증 명단</h2><span className="section-subtitle">카카오 최초 로그인 시 자동 인증되며, 납부 상태도 마이페이지에 반영됩니다.</span></div>
      <div className="admin-section-card__body admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>이름</th><th>학번</th><th>전화번호</th><th>납부 상태</th><th>인증 상태</th><th>관리</th></tr></thead>
          <tbody>{adminMembers.map(m => <tr key={m.id}><td><strong>{m.name}</strong></td><td>{m.studentId}</td><td>{m.phone}</td><td><StatusBadge tone={m.paid ? 'green' : 'red'}>{m.paid ? '납부자' : '미납부자'}</StatusBadge></td><td><StatusBadge tone={m.verified ? 'blue' : 'gray'}>{m.verified ? '인증완료' : '미인증'}</StatusBadge></td><td><div className="admin-table-actions"><button onClick={() => updateMember(m.id,{paid:!m.paid})}>{m.paid?'미납부 처리':'납부 처리'}</button><button onClick={() => updateMember(m.id,{verified:!m.verified})}>{m.verified?'미인증 처리':'인증 처리'}</button></div></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  </AdminShell>
}
