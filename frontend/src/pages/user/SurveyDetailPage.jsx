import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import StatusBadge from '../../components/common/StatusBadge'
import { surveys } from '../../data/demoData'
import './UserPages.css'
import './SurveyPages.css'
export default function SurveyDetailPage(){const{id}=useParams();const survey=useMemo(()=>surveys.find(x=>x.id===Number(id))??surveys[0],[id]);const[answers,setAnswers]=useState({});return <UserPageShell compact><PageTitle title="설문 참여" backTo="/surveys"/><section className="content-card survey-detail"><div className="survey-detail__head"><StatusBadge tone="orange">진행 중</StatusBadge><h1>{survey.title}</h1><p>{survey.subtitle}</p><div>응답 {survey.responses}명 · {new Date(survey.endAt).toLocaleDateString('ko-KR')} 마감</div></div><div className="survey-detail__questions">{survey.questions.map((q,idx)=><div className="survey-question" key={q.id}><strong>Q{idx+1}. {q.title}</strong><div className="survey-options">{q.options.map(opt=><label className={answers[q.id]===opt?'active':''} key={opt}><input type="radio" name={`q-${q.id}`} checked={answers[q.id]===opt} onChange={()=>setAnswers({...answers,[q.id]:opt})}/><span>{opt}</span></label>)}</div></div>)}</div><div className="survey-detail__actions"><Link className="secondary-btn" to="/surveys">나중에 하기</Link><Link className={`primary-btn ${Object.keys(answers).length===survey.questions.length?'':'disabled-link'}`} to="/surveys/complete">제출하기</Link></div></section></UserPageShell>}
