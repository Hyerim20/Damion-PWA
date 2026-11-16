import { useMemo, useState } from 'react'
import { FileCheck2, Search } from 'lucide-react'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import './UserPages.css'
import './SpendingPage.css'
import { useAppState } from '../../state/AppStateContext'
export default function SpendingPage() {
  const { spending } = useAppState()
  const [filter, setFilter] = useState('전체')
  const [query, setQuery] = useState('')
  const visible = useMemo(
    () =>
      spending.filter(
        (x) => (filter === '전체' || x.category === filter) && (!query || x.title.includes(query)),
      ),
    [spending, filter, query],
  )
  const income = spending.reduce((a, b) => a + b.income, 0),
    expense = spending.reduce((a, b) => a + b.expense, 0)
  return (
    <UserPageShell>
      <PageTitle
        title="투명한 사용 내역"
        description="학생회비의 수입과 지출을 누구나 투명하게 확인할 수 있습니다."
      />
      <div className="spending-summary-grid">
        <div className="content-card">
          <span>총 수입</span>
          <strong>{income.toLocaleString()}원</strong>
        </div>
        <div className="content-card">
          <span>총 지출</span>
          <strong>{expense.toLocaleString()}원</strong>
        </div>
        <div className="content-card">
          <span>현재 잔액</span>
          <strong className="success-highlight">{(income - expense).toLocaleString()}원</strong>
        </div>
      </div>
      <div className="filter-bar spending-filter">
        {['전체', '행사', '복지', '운영', '회비', '홍보'].map((x) => (
          <button
            key={x}
            className={`filter-chip ${filter === x ? 'active' : ''}`}
            onClick={() => setFilter(x)}
          >
            {x}
          </button>
        ))}
        <label className="search-input">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="사용 내역 검색"
          />
          <Search size={17} />
        </label>
      </div>
      <section className="content-card">
        <div className="content-card__header">
          <h2>학생회비 사용 내역</h2>
          <span className="inline-action">월별 공개 기준</span>
        </div>
        <div className="content-card__body">
          <div className="spending-table">
            <div className="spending-table__head">
              <span>날짜</span>
              <span>분류</span>
              <span>내용</span>
              <span>수입</span>
              <span>지출</span>
              <span>증빙</span>
            </div>
            {visible.map((x) => (
              <div className="spending-table__row" key={x.id}>
                <span>{new Date(x.date).toLocaleDateString('ko-KR')}</span>
                <span>
                  <StatusBadge tone="blue">{x.category}</StatusBadge>
                </span>
                <strong>{x.title}</strong>
                <span className="success-highlight">
                  {x.income ? `${x.income.toLocaleString()}원` : '-'}
                </span>
                <span className="red-highlight">
                  {x.expense ? `${x.expense.toLocaleString()}원` : '-'}
                </span>
                <span>
                  {x.proof ? (
                    <button className="proof-btn">
                      <FileCheck2 size={14} />
                      증빙 보기
                    </button>
                  ) : (
                    '-'
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </UserPageShell>
  )
}
