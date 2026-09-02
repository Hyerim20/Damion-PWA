import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  applications as seedApplications,
  cancellations as seedCancellations,
  demoUser,
  favorites as seedFavorites,
  notifications as seedNotifications,
} from '../data/demoData'

const STORAGE_KEY='damoim.app-state.v3'
const AppStateContext=createContext(null)

const nowLabel=()=>new Date().toLocaleString('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
const nextId=()=>Date.now()+Math.floor(Math.random()*1000)

const seedConversations=[
  {
    id:'bot-1',type:'BOT',title:'MT 신청 및 환불 문의',updatedAt:'오늘 14:32',preview:'MT 신청 취소 시 환불 금액이 궁금해요.',
    messages:[
      {id:1,role:'assistant',text:'안녕하세요. 다모임 AI 챗봇입니다. 이벤트 신청, 회비, 일정, 취소·환불에 대해 물어보세요.',createdAt:'오늘 14:29'},
      {id:2,role:'user',text:'MT 신청 취소 시 환불 금액이 궁금해요.',createdAt:'오늘 14:31'},
      {id:3,role:'assistant',text:'MT는 현재 정책 기준 행사 3일 전까지 70% 환불 구간입니다. 정확한 금액은 신청내역의 예상 환불금 확인에서 다시 계산됩니다.',createdAt:'오늘 14:32'},
    ]
  },
  {
    id:'bot-2',type:'BOT',title:'학생회비 납부 확인',updatedAt:'어제 11:10',preview:'제가 납부자로 인증되었는지 확인하고 싶어요.',
    messages:[
      {id:11,role:'assistant',text:'마이페이지의 납부 상태와 인증 상태를 확인해드릴 수 있어요.',createdAt:'어제 11:08'},
      {id:12,role:'user',text:'제가 납부자로 인증되었는지 확인하고 싶어요.',createdAt:'어제 11:09'},
      {id:13,role:'assistant',text:'현재 회원 정보에는 납부자·인증완료 상태로 반영되어 있습니다.',createdAt:'어제 11:10'},
    ]
  }
]

const initialState={
  session:{loggedIn:true,user:demoUser},
  favoriteIds:seedFavorites.map(x=>x.id),
  applications:seedApplications,
  cancellations:seedCancellations,
  notifications:seedNotifications,
  conversations:seedConversations,
  activeBotConversationId:'bot-1',
}

function loadInitial(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY)
    if(!raw)return initialState
    return {...initialState,...JSON.parse(raw)}
  }catch{return initialState}
}

function botAnswer(q){
  const text=q.toLowerCase()
  if(text.includes('환불')||text.includes('취소')) return {resolved:true,text:'현재 신청 상태와 이벤트 환불 Rule을 기준으로 예상 환불액을 확인할 수 있습니다. 마이페이지 → 신청내역 → 신청 취소에서 예상 환불금을 먼저 확인해 주세요.'}
  if(text.includes('회비')||text.includes('납부')) return {resolved:true,text:'현재 회원님의 회비 상태는 마이페이지 이름 옆 배지에서 확인할 수 있습니다. 관리자 CSV의 납부 컬럼이 y이면 납부자, n이면 미납부자로 반영됩니다.'}
  if(text.includes('일정')||text.includes('언제')||text.includes('캘린더')) return {resolved:true,text:'캘린더에서 날짜를 선택하면 해당 날짜의 이벤트·설문·회비 일정을 확인할 수 있고, 연결된 일정은 클릭해서 상세 페이지로 이동할 수 있습니다.'}
  if(text.includes('신청')) return {resolved:true,text:'이벤트 상세에서 신청하기를 누르면 회원가입 때 등록한 이름·학번·전화번호·이메일을 그대로 사용합니다. 별도 신청서는 작성하지 않습니다.'}
  return {resolved:false,text:'제가 가진 Rule과 일정 정보만으로는 이 질문을 정확하게 해결하기 어렵습니다. 학생회 상담으로 연결해 드릴까요?'}
}

export function AppStateProvider({children}){
  const [state,setState]=useState(loadInitial)
  const timers=useRef([])
  useEffect(()=>{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))},[state])
  useEffect(()=>()=>timers.current.forEach(clearTimeout),[])

  const update=fn=>setState(prev=>fn(prev))
  const pushNotification=(notification)=>update(prev=>({...prev,notifications:[{id:nextId(),time:'방금 전',read:false,...notification},...prev.notifications]}))

  const toggleFavorite=eventId=>update(prev=>{
    const exists=prev.favoriteIds.includes(Number(eventId))
    return {...prev,favoriteIds:exists?prev.favoriteIds.filter(id=>id!==Number(eventId)):[...prev.favoriteIds,Number(eventId)]}
  })

  const applyEvent=(event,amount=0)=>update(prev=>{
    if(prev.applications.some(x=>x.eventId===event.id))return prev
    const next={id:nextId(),eventId:event.id,title:event.title,status:amount>0?'PAID':'APPLIED',appliedAt:new Date().toISOString(),amount,imageUrl:event.imageUrl}
    return {...prev,applications:[next,...prev.applications],notifications:[{id:nextId(),title:`${event.title} 신청 완료`,body:'신청 내역에서 상태를 확인할 수 있습니다.',time:'방금 전',type:'EVENT',to:'/mypage/applications',read:false},...prev.notifications]}
  })

  const cancelEvent=(eventId,refundAmount=0)=>update(prev=>{
    const app=prev.applications.find(x=>x.eventId===Number(eventId))
    if(!app)return prev
    const cancel={id:nextId(),eventId:app.eventId,title:app.title,status:'CANCELLED',cancelledAt:new Date().toISOString(),refundAmount,imageUrl:app.imageUrl}
    return {...prev,applications:prev.applications.filter(x=>x.eventId!==Number(eventId)),cancellations:[cancel,...prev.cancellations],notifications:[{id:nextId(),title:`${app.title} 신청 취소 완료`,body:`${refundAmount.toLocaleString('ko-KR')}원 환불 요청이 접수되었습니다.`,time:'방금 전',type:'REFUND',to:'/mypage/cancellations',read:false},...prev.notifications]}
  })

  const markNotificationRead=id=>update(prev=>({...prev,notifications:prev.notifications.map(n=>n.id===id?{...n,read:true}:n)}))
  const markAllNotificationsRead=()=>update(prev=>({...prev,notifications:prev.notifications.map(n=>({...n,read:true}))}))

  const ensureBotConversation=()=>{
    let id=state.activeBotConversationId
    if(id&&state.conversations.some(c=>c.id===id))return id
    id=`bot-${nextId()}`
    update(prev=>({...prev,activeBotConversationId:id,conversations:[{id,type:'BOT',title:'AI 챗봇 상담',updatedAt:nowLabel(),preview:'새 상담',messages:[{id:nextId(),role:'assistant',text:'안녕하세요. 다모임 AI 챗봇입니다. 무엇을 도와드릴까요?',createdAt:nowLabel()}]},...prev.conversations]}))
    return id
  }

  const sendBotMessage=(conversationId,text)=>{
    const q=text.trim(); if(!q)return
    const id=conversationId||ensureBotConversation()
    update(prev=>({...prev,activeBotConversationId:id,conversations:prev.conversations.map(c=>c.id===id?{...c,updatedAt:nowLabel(),preview:q,messages:[...c.messages,{id:nextId(),role:'user',text:q,createdAt:nowLabel()}]}:c)}))
    const answer=botAnswer(q)
    const timer=setTimeout(()=>{
      update(prev=>({...prev,
        conversations:prev.conversations.map(c=>c.id===id?{...c,updatedAt:nowLabel(),preview:answer.text,messages:[...c.messages,{id:nextId(),role:'assistant',text:answer.text,createdAt:nowLabel(),escalationOffer:!answer.resolved}]}:c),
        notifications:[{id:nextId(),title:'AI 챗봇 답변이 도착했습니다.',body:answer.text.slice(0,55),time:'방금 전',type:'CHATBOT',to:`/chatbot?conversation=${id}`,read:false},...prev.notifications]
      }))
    },500)
    timers.current.push(timer)
  }

  const escalateToHuman=(botConversationId)=>{
    const existing=state.conversations.find(c=>c.type==='HUMAN'&&c.sourceBotConversationId===botConversationId&&c.status!=='CLOSED')
    if(existing)return existing.id
    const id=`human-${nextId()}`
    const conversation={id,type:'HUMAN',sourceBotConversationId:botConversationId,title:'학생회 상담',status:'IN_PROGRESS',updatedAt:nowLabel(),preview:'학생회 상담이 연결되었습니다.',messages:[{id:nextId(),role:'system',text:'AI 상담에서 학생회 상담으로 연결되었습니다.',createdAt:nowLabel()},{id:nextId(),role:'council',text:'안녕하세요. 학생회 상담입니다. AI 챗봇에서 해결되지 않은 내용을 이어서 도와드릴게요.',createdAt:nowLabel()}]}
    update(prev=>({...prev,conversations:[conversation,...prev.conversations],notifications:[{id:nextId(),title:'학생회 상담이 연결되었습니다.',body:'학생회와 채팅을 시작할 수 있습니다.',time:'방금 전',type:'INQUIRY',to:`/inquiries/${id}/chat`,read:false},...prev.notifications]}))
    return id
  }

  const sendHumanMessage=(conversationId,text)=>{
    const q=text.trim();if(!q)return
    update(prev=>({...prev,conversations:prev.conversations.map(c=>c.id===conversationId?{...c,status:'WAITING',updatedAt:nowLabel(),preview:q,messages:[...c.messages,{id:nextId(),role:'user',text:q,createdAt:nowLabel()}]}:c)}))
  }

  const sendCouncilMessage=(conversationId,text,{close=false}={})=>{
    const reply=text.trim();if(!reply)return
    update(prev=>({...prev,
      conversations:prev.conversations.map(c=>c.id===conversationId?{...c,status:close?'CLOSED':'IN_PROGRESS',updatedAt:nowLabel(),preview:reply,messages:[...c.messages,{id:nextId(),role:'council',text:reply,createdAt:nowLabel()}]}:c),
      notifications:[{id:nextId(),title:'학생회에서 답변이 도착했습니다.',body:reply.slice(0,55),time:'방금 전',type:'INQUIRY',to:`/inquiries/${conversationId}/chat`,read:false},...prev.notifications]
    }))
  }

  const login=()=>update(prev=>({...prev,session:{...prev.session,loggedIn:true}}))
  const logout=()=>update(prev=>({...prev,session:{...prev.session,loggedIn:false}}))
  const resetDemoState=()=>setState(initialState)

  const value=useMemo(()=>({
    ...state,
    favoriteIds:state.favoriteIds,
    isFavorite:id=>state.favoriteIds.includes(Number(id)),
    isApplied:id=>state.applications.some(x=>x.eventId===Number(id)),
    toggleFavorite,applyEvent,cancelEvent,markNotificationRead,markAllNotificationsRead,
    sendBotMessage,escalateToHuman,sendHumanMessage,sendCouncilMessage,pushNotification,login,logout,resetDemoState,
  }),[state])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export const useAppState=()=>{
  const value=useContext(AppStateContext)
  if(!value)throw new Error('useAppState must be used inside AppStateProvider')
  return value
}
