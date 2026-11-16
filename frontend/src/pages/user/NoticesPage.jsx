import { Search, Pin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import './UserPages.css'

import { useAppState } from '../../state/AppStateContext'
export default function NoticesPage() {
  const { notices } = useAppState()
  const [query, setQuery] = useState('')
  const visible = useMemo(
    () => notices.filter((n) => !query || n.title.toLowerCase().includes(query.toLowerCase())),
    [notices, query],
  )
  return (
    <UserPageShell>
      <PageTitle
        title="공지사항"
        description="학생회에서 등록한 주요 공지와 행사 안내를 확인하세요."
      />
      <div className="filter-bar">
        <label className="search-input">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="공지 검색" />
          <Search size={17} />
        </label>
      </div>
      <section className="content-card">
        <div className="content-card__body">
          {visible.map((n) => (
            <Link className="notice-page-row" to={`/notices/${n.id}`} key={n.id}>
              {n.imageUrl ? (
                <img src={n.imageUrl} alt="" />
              ) : (
                <div className="notice-page-row__placeholder">공지</div>
              )}
              <div className="notice-page-row__body">
                <div>
                  {n.pinned && <Pin size={13} />}
                  <StatusBadge tone={n.category === '행사' ? 'orange' : 'blue'}>
                    {n.category}
                  </StatusBadge>
                </div>
                <strong>{n.title}</strong>
                <p>{n.content}</p>
                <span>{new Date(n.publishedAt).toLocaleDateString('ko-KR')}</span>
              </div>
              <b>상세 보기 →</b>
            </Link>
          ))}
        </div>
      </section>
    </UserPageShell>
  )
}
