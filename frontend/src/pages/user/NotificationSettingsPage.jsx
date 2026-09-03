import { useState } from 'react'
import UserPageShell from '../../components/user/UserPageShell'
import PageTitle from '../../components/common/PageTitle'
import './UserPages.css'
import './MyPages.css'
const initial=[['event','이벤트 신청/마감 알림',true],['survey','설문 시작/마감 알림',true],['payment','결제·환불 처리 알림',true],['notice','중요 공지 알림',true],['marketing','행사 추천 알림',false]]
export default function NotificationSettingsPage(){const[state,setState]=useState(Object.fromEntries(initial.map(([k,,v])=>[k,v])));return <UserPageShell compact><PageTitle title="알림 설정" backTo="/mypage"/><section className="content-card"><div className="content-card__body notification-settings-list">{initial.map(([k,label])=><div key={k}><span>{label}</span><button className={`toggle ${state[k]?'on':''}`} onClick={()=>setState({...state,[k]:!state[k]})}><i/></button></div>)}</div></section></UserPageShell>}
