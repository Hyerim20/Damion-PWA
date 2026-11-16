export const CHATBOT_WELCOME='안녕하세요. 다모임 AI 도우미입니다. 아래에서 도움이 필요한 항목을 선택하거나 궁금한 내용을 자유롭게 입력해 주세요.'

export const CHATBOT_TOPICS=[
  {id:'application',title:'행사 신청',description:'신청 기간·자격·내역 확인',prompt:'행사 신청 도움말',questions:['지금 신청 가능한 행사가 뭐야?','내 신청 상태를 알려줘','행사 신청은 어떻게 해?']},
  {id:'payment',title:'결제·환불',description:'결제 상태·취소·예상 환불',prompt:'결제와 환불 도움말',questions:['내 결제 상태를 확인해줘','신청을 취소하면 환불돼?','결제가 실패했을 때 어떻게 해?']},
  {id:'waitlist',title:'대기자 안내',description:'대기 순번·자동 승급 확인',prompt:'대기자 도움말',questions:['대기 순번은 어떻게 확인해?','자리가 나면 자동으로 신청돼?','대기를 취소하고 싶어']},
  {id:'survey',title:'설문·투표',description:'참여 가능한 설문과 결과 확인',prompt:'설문과 투표 도움말',questions:['지금 참여할 수 있는 설문 알려줘','설문 결과는 언제 보여?','과잠 디자인 투표는 어디서 해?']},
  {id:'account',title:'계정·학생 인증',description:'학교 메일·회비·카카오 로그인',prompt:'계정과 학생 인증 도움말',questions:['내 회비 인증 상태 알려줘','학교 이메일 인증이 안돼','카카오 로그인이 안돼']},
  {id:'schedule',title:'일정·공지',description:'행사 날짜·장소·공지 확인',prompt:'일정과 공지 도움말',questions:['MT 일정 알려줘','다가오는 행사 알려줘','공지사항은 어디서 확인해?']},
]

const normalize=value=>String(value??'').toLowerCase().replace(/\s+/g,' ').trim()
const hasAny=(text,words)=>words.some(word=>text.includes(word))
const formatDate=value=>{
  const date=new Date(value)
  if(Number.isNaN(date.getTime()))return null
  return new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(date)
}
const topicById=id=>CHATBOT_TOPICS.find(topic=>topic.id===id)
const response=(topic,title,text,action=null,resolved=true)=>({topic,title,text,action,resolved})

function eventPhase(event,now=Date.now()){
  const stored=String(event?.status??'').toUpperCase()
  const start=new Date(event?.applyStartAt).getTime(),end=new Date(event?.applyEndAt).getTime()
  if(stored==='CLOSED'||(Number.isFinite(end)&&now>end))return'CLOSED'
  if(stored==='SCHEDULED'||(Number.isFinite(start)&&now<start))return'SCHEDULED'
  return'OPEN'
}
function surveyPhase(survey,now=Date.now()){
  const stored=String(survey?.status??'').toUpperCase()
  const start=new Date(survey?.startAt).getTime(),end=new Date(survey?.endAt).getTime()
  if(!['OPEN','SCHEDULED'].includes(stored)||(Number.isFinite(end)&&now>end))return'CLOSED'
  if(stored==='SCHEDULED'||(Number.isFinite(start)&&now<start))return'SCHEDULED'
  return'OPEN'
}
function targetEvent(text,events=[]){
  return [...events].filter(event=>event?.title&&text.includes(normalize(event.title))).sort((a,b)=>b.title.length-a.title.length)[0]??null
}
// '과잠 공동구매'를 '과잠'이라고만 불러도 찾는다. 다른 뜻과 헷갈리지 않게, 행사에 대한 질문 단어가 있을 때만 쓴다.
const EVENT_QUESTION=['언제','어디','장소','시간','마감','얼마','가격','참가비','비용','환불','취소','신청','일정','날짜']
function looseEvent(text,events=[]){
  if(!hasAny(text,EVENT_QUESTION))return null
  const hits=events.filter(event=>{const head=normalize(event?.title).split(' ')[0];return head.length>=2&&text.includes(head)})
  return hits.length===1?hits[0]:null
}
function relatedApplication(event,applications=[]){
  if(event)return applications.find(item=>Number(item.eventId)===Number(event.id))??null
  return null
}
function applicationLine(application){
  if(!application)return null
  if(application.status==='WAITING')return `${application.title}은(는) 현재 대기 ${application.waitingPosition??'-'}번입니다.`
  if(application.status==='PAYMENT_REQUIRED')return `${application.title}은(는) 자리 배정 후 결제가 필요합니다.${application.paymentDeadline?` 결제 기한은 ${formatDate(application.paymentDeadline)}입니다.`:''}`
  if(application.status==='PAID')return `${application.title}은(는) 결제까지 완료되었습니다.${application.amount?` (결제 금액 ${Number(application.amount).toLocaleString('ko-KR')}원)`:''}`
  if(application.status==='APPLIED')return `${application.title}은(는) 신청이 완료되었습니다.`
  return `${application.title}의 현재 상태는 ${application.status}입니다.`
}
const won=value=>`${Number(value||0).toLocaleString('ko-KR')}원`
const DAY=86400000
const ACTIVE=['APPLIED','PAYMENT_REQUIRED','PAID','WAITING']
// 서버 RefundPolicy.java와 같은 규칙: 행사 시작 7일 전까지 100%, 1일 전까지 70%, 그 뒤 0%.
export function refundRate(startAt,now=Date.now()){
  const left=new Date(startAt).getTime()-now
  if(!Number.isFinite(left))return null
  return left>=7*DAY?100:left>=DAY?70:0
}
const eventLabel=event=>`${event.title}${event.startAt?` (${formatDate(event.startAt)})`:''}`
// 행사를 특정하지 못했을 때: 후보를 번호로 보여 주고, 다음 답변에서 고를 수 있게 pending을 남긴다.
function askWhichEvent(intent,candidates,question){
  const list=candidates.slice(0,6)
  return {...response(intent==='refund'?'payment':'schedule','어떤 행사인지 알려주세요',`${question}\n${list.map((event,index)=>`${index+1}. ${eventLabel(event)}`).join('\n')}\n행사 이름이나 번호로 답해 주세요.`),pending:{intent,eventIds:list.map(event=>event.id)},choices:list.map(event=>event.title)}
}
function pickPending(text,pending,events){
  const candidates=pending.eventIds.map(id=>events.find(event=>Number(event.id)===Number(id))).filter(Boolean)
  const byTitle=targetEvent(text,candidates)
  if(byTitle)return byTitle
  const ordinal=['첫','두','세','네','다섯','여섯'].findIndex(word=>text.includes(`${word} 번째`)||text.includes(`${word}번째`))
  const number=text.match(/^(\d)\s*(번|번째)?\s*(이요|요|행사)?[.!]?$/)
  const index=number?Number(number[1])-1:ordinal
  return index>=0?candidates[index]??null:null
}
function priceAnswer(event,user){
  const paid=Number(event.paidPrice||0),unpaid=Number(event.unpaidPrice||0)
  const link={label:`${event.title} 상세 보기`,to:`/events/${event.id}`}
  // '학생회비 납부'처럼 상시 진행 항목은 신청 행사가 아니라 0원이 "무료"라는 뜻이 아니다.
  if(String(event.status).toUpperCase()==='ALWAYS')return response('account',`${event.title} 안내`,`${event.title}은(는) 참가비가 있는 신청 행사가 아니라 상태를 확인하는 항목이라 금액이 등록되어 있지 않습니다. 정확한 금액은 학생회 상담으로 문의해 주세요.`,link)
  if(paid===unpaid)return response('schedule',`${event.title} 참가비`,`${event.title} 참가비는 ${paid?won(paid):'무료'}입니다. 학생회비 납부 여부와 관계없이 같습니다.`,link)
  if(!paid&&!unpaid)return response('schedule',`${event.title} 참가비`,`${event.title}은(는) 무료 행사입니다.`,{label:`${event.title} 상세 보기`,to:`/events/${event.id}`})
  const mine=user?`\n회원님은 학생회비 ${user.feePaid?`납부자로 확인되어 ${won(paid)}`:`납부가 확인되지 않아 ${won(unpaid)}`}입니다.`:''
  return response('schedule',`${event.title} 참가비`,`학생회비 납부자: ${won(paid)}\n미납부자: ${won(unpaid)}${mine}${event.requireFeePaid?'\n이 행사는 학생회비 납부자만 신청할 수 있습니다.':''}`,{label:`${event.title} 상세 보기`,to:`/events/${event.id}`})
}
function deadlineAnswer(event){
  const phase=eventPhase(event)
  const state={OPEN:'현재 신청할 수 있습니다.',SCHEDULED:`아직 신청 전입니다.${event.applyStartAt?` 신청은 ${formatDate(event.applyStartAt)}부터입니다.`:''}`,CLOSED:'신청이 마감되었습니다.'}[phase]
  return response('application',`${event.title} 신청 마감`,`${event.applyEndAt?`신청 마감: ${formatDate(event.applyEndAt)}`:'신청 마감일이 등록되어 있지 않습니다.'}\n${state}`,{label:`${event.title} 상세 보기`,to:`/events/${event.id}`})
}
function refundAnswer(event,application,now=Date.now()){
  const start=new Date(event.startAt).getTime()
  const action={label:'신청 내역에서 취소하기',to:'/mypage/applications'}
  if(!Number.isFinite(start))return response('payment',`${event.title} 환불 규정`,'행사 시작일이 등록되지 않아 환불 금액을 계산할 수 없습니다. 학생회 상담으로 문의해 주세요.',action)
  const rule=`• ${formatDate(start-7*DAY)}까지 취소: 100% 환불\n• ${formatDate(start-DAY)}까지 취소: 70% 환불\n• 그 이후 취소: 환불 없음`
  const free=!Number(event.paidPrice||0)&&!Number(event.unpaidPrice||0)
  let mine=''
  if(free)mine='\n무료 행사라 환불할 금액은 없고, 신청 내역에서 취소만 하면 됩니다.'
  else if(application?.status==='PAID'&&application.amount>0){const rate=refundRate(event.startAt,now);mine=`\n회원님은 ${won(application.amount)}을 결제했고, 지금 취소하면 ${rate}% 환불로 ${won(Math.floor(application.amount*rate/100))}을 돌려받습니다.`}
  else if(application)mine='\n아직 결제 전이라 환불할 금액은 없고, 신청 내역에서 취소만 하면 됩니다.'
  return response('payment',`${event.title} 환불 규정`,`행사 시작: ${formatDate(start)}\n${rule}${mine}`,action)
}
function monthEvents(text,events,now=new Date()){
  const match=text.match(/(\d{1,2})\s*월/)
  const month=match?Number(match[1]):text.includes('이번 달')||text.includes('이번달')?now.getMonth()+1:text.includes('다음 달')||text.includes('다음달')?(now.getMonth()+1)%12+1:null
  if(!month||month<1||month>12)return null
  // 그 달에 '열리는' 행사, 그 달에 신청이 마감되는 행사, 그 달에도 계속 진행 중인 항목을 나눠 보여 준다.
  const monthOf=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?null:date.getFullYear()*12+date.getMonth()}
  const build=year=>{
    const key=year*12+month-1
    const starts=events.filter(e=>monthOf(e.startAt)===key)
    const closes=events.filter(e=>monthOf(e.applyEndAt)===key&&!starts.includes(e)&&String(e.status).toUpperCase()!=='ALWAYS')
    const ongoing=events.filter(e=>!starts.includes(e)&&!closes.includes(e)&&monthOf(e.startAt)<key&&monthOf(e.endAt)>=key)
    return {starts,closes,ongoing}
  }
  const sort=list=>[...list].sort((x,y)=>new Date(x.startAt)-new Date(y.startAt))
  let found=build(now.getFullYear())
  if(!found.starts.length&&!found.closes.length&&!found.ongoing.length)found=build(now.getFullYear()+1)
  const lines=[]
  lines.push(found.starts.length?sort(found.starts).map(e=>`• ${e.title} · ${formatDate(e.startAt)}${e.location?` · ${e.location}`:''}`).join('\n'):`${month}월에 열리는 행사는 없습니다.`)
  if(found.closes.length)lines.push(`${month}월에 신청이 마감되는 행사\n${found.closes.map(e=>`• ${e.title} · 신청 마감 ${formatDate(e.applyEndAt)} (행사일 ${formatDate(e.startAt)})`).join('\n')}`)
  if(found.ongoing.length)lines.push(`${month}월에도 진행 중\n${found.ongoing.map(e=>`• ${e.title} · ${formatDate(e.endAt)}까지`).join('\n')}`)
  return response('schedule',`${month}월 행사`,lines.join('\n\n'),{label:'캘린더 확인',to:'/calendar'})
}
function answerFor(intent,event,context){
  const application=(context.applications??[]).find(item=>Number(item.eventId)===Number(event.id))??null
  if(intent==='price')return priceAnswer(event,context.user)
  if(intent==='deadline')return deadlineAnswer(event)
  return refundAnswer(event,application)
}

function overviewAnswer(text){
  const topic=CHATBOT_TOPICS.find(item=>text.includes(normalize(item.prompt)))
  if(!topic)return null
  const copy={
    application:'이벤트 상세 화면에서 신청 기간과 자격을 확인한 뒤 신청할 수 있습니다. 신청 결과와 대기 순번은 마이페이지의 신청 내역에 바로 표시됩니다.',
    payment:'유료 행사는 자리 배정 후 토스 테스트 결제를 진행합니다. 결제 상태와 주문번호는 결제 내역에서 확인하고, 취소 전에는 예상 환불액을 먼저 확인할 수 있습니다.',
    waitlist:'정원이 찬 행사는 신청 시각 순서로 대기 번호가 발급됩니다. 기존 참가자가 취소하면 서버가 다음 대기자 한 명을 자동으로 승급합니다.',
    survey:'진행 중인 설문은 설문 메뉴에서 참여할 수 있습니다. 참여 기간에는 문항이 표시되고, 마감 후에는 집계 결과가 공개됩니다.',
    account:'학교 이메일 인증 후 가입할 수 있으며 회비·학생 인증 상태는 마이페이지에서 확인합니다. 카카오 로그인 사용자도 신청 전에 학교 인증이 필요합니다.',
    schedule:'캘린더에서 행사·설문·회비 일정을 날짜별로 볼 수 있고, 공지사항에서 장소 변경과 준비물을 확인할 수 있습니다.',
  }[topic.id]
  return response(topic.id,topic.title,copy,{label:`${topic.title} 관련 화면 보기`,to:{application:'/events',payment:'/mypage/payments',waitlist:'/mypage/applications',survey:'/surveys',account:'/mypage',schedule:'/calendar'}[topic.id]})
}

export function answerChatbot(question,context={}){
  const current=normalize(question)
  // 챗봇이 보여 준 행사 목록까지 읽으면 사용자가 말하지 않은 행사를 고르게 된다. 사용자 말만 본다.
  const recent=normalize((context.recentMessages??[]).filter(message=>message.role!=='assistant').map(message=>message.text).join(' '))
  const full=`${recent} ${current}`.trim()
  const events=context.events??[],applications=context.applications??[],surveys=context.surveys??[]
  const event=targetEvent(full,events)??looseEvent(current,events)
  const application=relatedApplication(event,applications)
  const overview=overviewAnswer(current)
  if(overview)return overview

  if(hasAny(current,['안녕','반가워','도와줘','뭘 할 수','무엇을 할 수']))return response('welcome','무엇을 도와드릴까요?','행사 신청, 결제·환불, 대기 순번, 설문, 학생 인증, 일정 안내를 도와드릴 수 있어요. 아래 메뉴를 선택하거나 행사 이름과 함께 질문해 주세요.')
  if(hasAny(current,['학생회 연결','상담원','사람이랑','담당자']))return response('human','학생회 상담 연결','오른쪽 위의 학생회 연결 버튼을 누르면 현재 질문을 이어서 담당자에게 문의할 수 있습니다.',null,false)

  const paymentIntent=hasAny(current,['결제','입금','카드','승인','주문','영수증'])
  const refundIntent=hasAny(current,['환불','취소','돌려받','환급'])
  const waitingIntent=hasAny(current,['대기','순번','자리 나','승급'])
  const applicationIntent=hasAny(current,['신청','접수','참가','지원'])
  // '어디', '언제' 같은 말은 행사 이름이 있을 때만 일정 질문이다. 없으면 '학생회실 어디야?'도 일정 목록으로 답하게 된다.
  const scheduleIntent=hasAny(current,['일정','날짜','캘린더','마감','다가오는'])||(Boolean(event)&&hasAny(current,['언제','시간','장소','어디']))

  const priceIntent=hasAny(current,['얼마','가격','참가비','비용','금액'])&&!refundIntent&&!paymentIntent
  const deadlineIntent=hasAny(current,['마감'])
  const nameInCurrent=targetEvent(current,events)

  // 직전 답변에서 "어떤 행사인지" 물었으면, 이번 말은 그 답이다.
  if(context.pending?.intent){
    const picked=nameInCurrent??pickPending(current,context.pending,events)
    if(picked)return answerFor(context.pending.intent,picked,context)
    // 질문이 아니라 짧은 답인데 목록에 없으면, 다른 행사를 고르지 말고 목록을 다시 보여 준다.
    const candidates=context.pending.eventIds.map(id=>events.find(e=>Number(e.id)===Number(id))).filter(Boolean)
    if(candidates.length&&current.length<=20&&!hasAny(current,[...EVENT_QUESTION,'결제','대기','설문','투표','회비','로그인','공지','학생회','?']))
      return {...askWhichEvent(context.pending.intent,candidates,`'${question.trim()}'은(는) 목록에 없는 행사예요. 아래 행사 중에서 골라 주세요.`),title:'목록에서 골라 주세요'}
  }

  const month=hasAny(current,['행사','일정','이벤트','뭐 있','무엇이 있','뭐가 있'])&&monthEvents(current,events)
  if(month)return month

  if(priceIntent&&hasAny(current,['회비'])&&!nameInCurrent)return response('account','학생회비 금액','다모임에는 학생회비 금액이 등록되어 있지 않아 정확한 금액을 안내해 드릴 수 없습니다. 내 납부 상태는 마이페이지에서 확인할 수 있고, 금액은 학생회 상담으로 문의해 주세요.',{label:'마이페이지 확인',to:'/mypage'})

  const fieldIntent=refundIntent&&!waitingIntent?'refund':priceIntent?'price':deadlineIntent?'deadline':null
  if(fieldIntent){
    if(event)return answerFor(fieldIntent,event,context)
    const mine=applications.filter(item=>ACTIVE.includes(item.status)).map(item=>events.find(e=>Number(e.id)===Number(item.eventId))).filter(Boolean)
    if(fieldIntent==='refund'){
      if(mine.length===1)return answerFor('refund',mine[0],context)
      if(mine.length>1)return askWhichEvent('refund',mine,'신청하신 행사가 여러 개예요. 어떤 행사의 환불 규정이 궁금하신가요?')
      const upcoming=events.filter(e=>new Date(e.startAt).getTime()>Date.now()).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt))
      const general='환불은 행사 시작일을 기준으로 7일 전까지 100%, 1일 전까지 70%, 그 이후에는 환불되지 않습니다.'
      return upcoming.length?{...askWhichEvent('refund',upcoming,`${general}
어떤 행사인지 알려주시면 날짜와 금액을 정확히 알려 드릴게요.`)}:response('payment','환불 규정',general,{label:'신청 내역 보기',to:'/mypage/applications'})
    }
    const pool=events.filter(e=>eventPhase(e)!=='CLOSED'&&String(e.status).toUpperCase()!=='ALWAYS').sort((a,b)=>new Date(a.startAt)-new Date(b.startAt))
    if(pool.length)return askWhichEvent(fieldIntent,pool,fieldIntent==='price'?'어떤 행사의 참가비가 궁금하신가요?':'어떤 행사의 신청 마감이 궁금하신가요?')
    return response('schedule','어떤 행사인지 알려주세요','현재 신청할 수 있거나 예정된 행사가 없습니다.',{label:'전체 이벤트 보기',to:'/events'})
  }

  if(paymentIntent){
    if(!event&&applications.length)return response('payment','내 결제 상태',`${applications.slice(0,4).map(item=>`• ${applicationLine(item)}`).join('\n')}\n결제 승인 여부는 서버에 저장된 결제 상태를 기준으로 확인합니다.`,{label:'결제 내역 확인',to:'/mypage/payments'})
    if(application){
      const line=applicationLine(application)
      return response('payment','결제 상태 안내',`${line}\n결제 승인 여부는 성공 화면이 아니라 서버에 저장된 결제 상태를 기준으로 확인합니다.`,{label:'결제 내역 확인',to:'/mypage/payments'})
    }
    return response('payment','결제 안내','유료 행사는 신청 후 자리가 배정되면 결제 버튼이 활성화됩니다. 결제 실패 시 새로고침으로 성공 처리하지 말고 결제 내역에서 상태를 먼저 확인해 주세요.',{label:'결제 내역 확인',to:'/mypage/payments'})
  }

  if(waitingIntent){
    if(refundIntent)return response('waitlist','대기 취소 안내','대기 취소는 마이페이지 → 신청 내역에서 할 수 있습니다. 대기 중에는 아직 결제 전이라 환불할 금액이 없고, 취소하면 다음 대기자의 순번이 앞당겨집니다.',{label:'신청 내역에서 취소하기',to:'/mypage/applications'})
    const waiting=event?(application?.status==='WAITING'?[application]:[]):applications.filter(item=>item.status==='WAITING')
    if(waiting.length)return response('waitlist','현재 대기 순번',`${waiting.map(item=>`${item.title}은(는) 현재 대기 ${item.waitingPosition??'-'}번입니다.`).join('\n')}\n앞선 참가자가 취소하면 서버가 순서대로 한 명씩 승급하며 알림을 보내드립니다.`,{label:'대기 내역 확인',to:'/mypage/applications'})
    return response('waitlist','대기자 안내','정원이 찬 행사에 신청하면 신청 시각 순서로 대기 번호가 발급됩니다. 자리가 생기면 다음 대기자 한 명이 자동 승급되고, 유료 행사는 정해진 시간 안에 결제해야 합니다.',{label:'내 신청 내역',to:'/mypage/applications'})
  }

  if(applicationIntent||hasAny(current,['내 신청','신청 상태'])){
    if(hasAny(current,['가능','할 수','열린','지금'])){
      const open=events.filter(item=>eventPhase(item)==='OPEN').slice(0,4)
      return response('application','현재 신청 가능한 행사',open.length?open.map(item=>`• ${item.title}${item.applyEndAt?` · ${formatDate(item.applyEndAt)} 마감`:''}`).join('\n'):'현재 신청 가능한 행사가 없습니다.',{label:'전체 이벤트 보기',to:'/events'})
    }
    if(event){
      const phase=eventPhase(event),labels={OPEN:'현재 신청할 수 있습니다.',SCHEDULED:`아직 신청 전입니다.${event.applyStartAt?` ${formatDate(event.applyStartAt)}부터 신청할 수 있습니다.`:''}`,CLOSED:'신청이 마감되었습니다.'}
      return response('application',`${event.title} 신청 안내`,application?`${applicationLine(application)}\n${labels[phase]}`:`${labels[phase]}${event.applyEndAt&&phase==='OPEN'?` 신청 마감은 ${formatDate(event.applyEndAt)}입니다.`:''}`,{label:`${event.title} 상세 보기`,to:`/events/${event.id}`})
    }
    if(applications.length){
      return response('application','내 신청 상태',applications.slice(0,4).map(item=>`• ${applicationLine(item)}`).join('\n'),{label:'신청 내역 전체 보기',to:'/mypage/applications'})
    }
    return response('application','행사 신청 방법','이벤트 목록에서 행사를 선택한 뒤 신청 기간과 참가비를 확인하고 신청하기를 누르세요. 로그인과 학교 인증이 필요한 행사도 있습니다.',{label:'이벤트 보러 가기',to:'/events'})
  }

  if(scheduleIntent||event){
    if(event)return response('schedule',`${event.title} 일정`,[`행사: ${formatDate(event.startAt)??'일정 확인 중'}`,event.endAt?`종료: ${formatDate(event.endAt)}`:null,event.location?`장소: ${event.location}`:null,event.applyEndAt?`신청 마감: ${formatDate(event.applyEndAt)}`:null].filter(Boolean).join('\n'),{label:`${event.title} 상세 보기`,to:`/events/${event.id}`})
    const upcoming=events.filter(item=>new Date(item.startAt).getTime()>=Date.now()).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt)).slice(0,4)
    return response('schedule','다가오는 일정',upcoming.length?upcoming.map(item=>`• ${item.title} · ${formatDate(item.startAt)}`).join('\n'):'등록된 다가오는 행사가 없습니다.',{label:'캘린더 확인',to:'/calendar'})
  }

  if(hasAny(current,['설문','투표','문항','결과'])){
    const open=surveys.filter(item=>surveyPhase(item)==='OPEN').slice(0,4)
    if(hasAny(current,['가능','진행','참여','지금']))return response('survey','참여 가능한 설문',open.length?open.map(item=>`• ${item.title}${item.endAt?` · ${formatDate(item.endAt)} 마감`:''}`).join('\n'):'현재 참여 가능한 설문이 없습니다.',{label:'설문 목록 보기',to:'/surveys'})
    return response('survey','설문·투표 안내','설문 기간에는 문항과 선택지만 표시되고 결과는 숨겨집니다. 설문이 마감되면 같은 상세 화면에서 집계 결과를 확인할 수 있습니다.',{label:'설문 확인',to:'/surveys'})
  }

  if(hasAny(current,['회비','납부자','학생 인증','학번','재학'])){
    if(context.loggedIn&&context.user)return response('account','내 인증 상태',`학생회비: ${context.user.feePaid?'납부 확인':'미납부 또는 확인 대기'}\n학생 인증: ${context.user.identityVerified?'인증 완료':'인증 필요'}\n상태가 실제 납부 내역과 다르면 학생회 연결을 이용해 주세요.`,{label:'마이페이지 확인',to:'/mypage'})
    return response('account','학생·회비 인증','로그인 후 마이페이지에서 학생회비와 학교 인증 상태를 확인할 수 있습니다. 상태가 실제 납부 내역과 다르면 학생회에 확인을 요청해 주세요.',{label:'로그인하기',to:'/login'})
  }

  if(hasAny(current,['로그인','카카오','이메일','인증번호','비밀번호','가입'])){
    if(hasAny(current,['카카오']))return response('account','카카오 로그인 안내','카카오 로그인 후 처음 이용하는 사용자는 학교 이메일 인증을 완료해야 행사 신청 기능을 사용할 수 있습니다. 오류가 계속되면 현재 접속 주소와 카카오 Redirect URI가 같은지 확인이 필요합니다.',{label:'로그인 화면',to:'/login'})
    if(hasAny(current,['이메일','인증번호']))return response('account','학교 이메일 인증','`@seoultech.ac.kr` 이메일로 인증번호를 요청해 주세요. 인증번호는 5분 동안 유효하고, 재전송은 1분 뒤 가능합니다. 스팸함도 함께 확인해 주세요.',{label:'회원가입 화면',to:'/signup'})
    return response('account','로그인 도움말','이메일 로그인 또는 카카오 로그인을 이용할 수 있습니다. 로그인이 오래 유지된 뒤 만료되었다면 다시 로그인해 주세요.',{label:'로그인 화면',to:'/login'})
  }

  if(hasAny(current,['공지','알림','소식']))return response('schedule','공지·알림 안내','전체 공지는 공지사항에서 확인할 수 있고, 신청·결제·대기 승급처럼 개인에게 필요한 내용은 알림 메뉴로 전달됩니다.',{label:'공지사항 보기',to:'/notices'})

  const previousTopic=context.previousTopic
  if(previousTopic&&topicById(previousTopic))return response(previousTopic,'질문을 조금 더 알려주세요',`${topicById(previousTopic).title}에 관한 질문으로 이해했어요. 행사 이름이나 확인하려는 상태를 함께 적어 주시면 더 정확하게 안내할 수 있습니다.`,null,false)
  return response('unknown','질문을 정확히 이해하지 못했어요','행사 이름과 함께 신청, 결제, 환불, 대기 순번 중 무엇이 궁금한지 적어 주세요. 해결되지 않으면 학생회 담당자에게 현재 상담을 이어서 전달할 수 있습니다.',null,false)
}
