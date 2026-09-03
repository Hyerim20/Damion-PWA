import { BarChart3, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import './UserPages.css'
import './SurveyPages.css'
import { useAppState } from '../../state/AppStateContext'
export default function SurveysPage(){const{surveys}=useAppState();return <UserPageShell><PageTitle title="설문조사" description="학생회 운영과 행사에 여러분의 의견을 들려주세요."/><div className="survey-grid">{surveys.map(s=><Link to={`/surveys/${s.id}`} className="survey-card content-card" key={s.id}><div className="survey-card__top"><StatusBadge tone="orange">진행 중</StatusBadge><BarChart3 size={24}/></div><h2>{s.title}</h2><p>{s.subtitle}</p><div className="survey-card__meta"><span><Clock3 size={13}/>마감 {new Date(s.endAt).toLocaleString('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}</span><span>응답 {s.responses}명</span></div><b>설문 참여하기 →</b></Link>)}</div></UserPageShell>}
