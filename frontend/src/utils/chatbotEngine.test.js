import test from 'node:test'
import assert from 'node:assert/strict'
import {answerChatbot,refundRate} from './chatbotEngine.js'

const event={id:1,title:'MT',status:'OPEN',applyStartAt:'2026-10-01T00:00:00',applyEndAt:'2099-10-30T23:59:00',startAt:'2099-11-01T10:00:00',location:'가평'}

test('answers payment question with the signed-in user application state',()=>{
  const answer=answerChatbot('MT 결제 됐어?',{events:[event],applications:[{eventId:1,title:'MT',status:'PAID'}]})
  assert.equal(answer.topic,'payment')
  assert.match(answer.text,/결제까지 완료/)
  assert.equal(answer.action.to,'/mypage/payments')
})

test('answers a waiting question with the actual queue position',()=>{
  const answer=answerChatbot('내 대기 순번 알려줘',{applications:[{eventId:1,title:'MT',status:'WAITING',waitingPosition:3}]})
  assert.match(answer.text,/대기 3번/)
})

test('uses recent messages to understand a follow-up event question',()=>{
  const answer=answerChatbot('그럼 언제야?',{events:[event],recentMessages:[{text:'MT 신청하고 싶어'}]})
  assert.equal(answer.topic,'schedule')
  assert.match(answer.title,/MT/)
  assert.match(answer.text,/가평/)
})

test('lists open surveys for natural-language questions',()=>{
  const answer=answerChatbot('지금 할 수 있는 투표 있어?',{surveys:[{id:2,title:'과잠 디자인 투표',status:'OPEN',endAt:'2099-12-01T18:00:00'}]})
  assert.equal(answer.topic,'survey')
  assert.match(answer.text,/과잠 디자인 투표/)
})

test('a where-question without an event is not treated as a schedule question',()=>{
  const answer=answerChatbot('학생회실 어디야?',{events:[event]})
  assert.notEqual(answer.topic,'schedule')
  assert.equal(answer.resolved,false)
})

test('returns an escalation offer when the intent is unknown',()=>{
  const answer=answerChatbot('분실물 보관소에 파란 우산 있어?')
  assert.equal(answer.resolved,false)
  assert.equal(answer.topic,'unknown')
})

// 실제 질문 그대로 정확한 답이 나오는지 확인한다.
const year=new Date().getFullYear()
const mt={id:1,title:'MT',status:'OPEN',applyStartAt:'2026-10-01T00:00:00',applyEndAt:'2099-10-30T23:59:00',startAt:'2099-11-01T10:00:00',location:'가평',paidPrice:30000,unpaidPrice:50000}
const party={id:2,title:'개강파티',status:'OPEN',applyStartAt:'2026-10-01T00:00:00',applyEndAt:'2099-11-20T23:59:00',startAt:'2099-12-05T18:00:00',location:'체육관',paidPrice:0,unpaidPrice:0}
const novEvent={id:3,title:'간식행사',status:'OPEN',startAt:`${year}-11-25T14:00:00`,location:'학생회관'}
const decEvent={id:4,title:'종강총회',status:'OPEN',startAt:`${year}-12-10T18:00:00`}
const events=[mt,party,novEvent,decEvent]

test('lists only the events of the month asked about',()=>{
  const answer=answerChatbot('11월 행사가 무엇이 있는가?',{events})
  assert.equal(answer.title,'11월 행사')
  assert.match(answer.text,/간식행사/)
  assert.doesNotMatch(answer.text,/종강총회/)
})

test('answers the application deadline of the named event',()=>{
  const answer=answerChatbot('MT 마감 언제야?',{events})
  assert.equal(answer.title,'MT 신청 마감')
  assert.match(answer.text,/10월 30일/)
  assert.match(answer.text,/현재 신청할 수 있습니다/)
})

test('answers the price of the named event, including the price for this user',()=>{
  const answer=answerChatbot('MT 얼마야?',{events,user:{feePaid:true}})
  assert.match(answer.text,/납부자: 30,000원/)
  assert.match(answer.text,/미납부자: 50,000원/)
  assert.match(answer.text,/납부자로 확인되어 30,000원/)
  assert.match(answerChatbot('개강파티 참가비 얼마야?',{events}).text,/무료/)
})

test('asks which event when the price question names none, then answers the pick',()=>{
  const ask=answerChatbot('행사 얼마야?',{events})
  assert.equal(ask.pending.intent,'price')
  assert.ok(ask.choices.includes('MT'))
  const picked=answerChatbot('1번',{events,pending:ask.pending})
  assert.match(picked.title,/참가비/)
})

test('refund question without an event lists the user applications and waits for the choice',()=>{
  const applications=[{eventId:1,title:'MT',status:'PAID',amount:30000},{eventId:2,title:'개강파티',status:'APPLIED',amount:0}]
  const ask=answerChatbot('환불 규정 알려줘',{events,applications})
  assert.equal(ask.pending.intent,'refund')
  assert.deepEqual(ask.choices,['MT','개강파티'])
  assert.equal(ask.resolved,true)
  const answer=answerChatbot('MT',{events,applications,pending:ask.pending})
  assert.equal(answer.title,'MT 환불 규정')
  assert.match(answer.text,/100% 환불/)
  assert.match(answer.text,/30,000원을 결제했고, 지금 취소하면 100% 환불로 30,000원/)
  assert.doesNotMatch(answer.text,/개강파티/)
})

test('refund question with one application answers for that event directly',()=>{
  const answer=answerChatbot('환불 규정 알려줘',{events,applications:[{eventId:2,title:'개강파티',status:'APPLIED',amount:0}]})
  assert.equal(answer.title,'개강파티 환불 규정')
  assert.match(answer.text,/무료/)
})

test('refund rate matches the server rule (7 days 100%, 1 day 70%, then 0%)',()=>{
  const now=Date.parse('2026-11-01T00:00:00'),day=86400000
  assert.equal(refundRate(new Date(now+8*day).toISOString(),now),100)
  assert.equal(refundRate(new Date(now+3*day).toISOString(),now),70)
  assert.equal(refundRate(new Date(now+day/2).toISOString(),now),0)
})

test('payment status without an event lists every application, not just the first',()=>{
  const answer=answerChatbot('내 결제 상태 확인해줘',{events,applications:[{eventId:1,title:'MT',status:'PAID',amount:30000},{eventId:2,title:'개강파티',status:'APPLIED'}]})
  assert.match(answer.text,/MT/)
  assert.match(answer.text,/개강파티/)
})

test('finds an event by the first word of its title when the question is about the event',()=>{
  const goods={id:5,title:'과잠 공동구매',status:'OPEN',startAt:'2099-12-15T18:00:00',location:'온라인'}
  const answer=answerChatbot('과잠 언제 나와?',{events:[...events,goods]})
  assert.equal(answer.title,'과잠 공동구매 일정')
})

test('explains how to cancel a waitlist spot',()=>{
  const answer=answerChatbot('대기를 취소하고 싶어',{applications:[{eventId:2,title:'개강파티',status:'WAITING',waitingPosition:4}]})
  assert.equal(answer.title,'대기 취소 안내')
})

test('never calls the student-fee item free and never invents a fee amount',()=>{
  const fee={id:6,title:'학생회비 납부',status:'ALWAYS',startAt:'2026-01-01T00:00:00',paidPrice:0,unpaidPrice:0}
  const answer=answerChatbot('학생회비 얼마야?',{events:[...events,fee]})
  assert.doesNotMatch(answer.text,/무료|\d+,\d{3}원/)
  assert.match(answer.text,/등록되어 있지 않/)
})

test('a single price is stated once when members and non-members pay the same',()=>{
  const goods={id:5,title:'과잠 공동구매',status:'OPEN',startAt:'2099-12-15T18:00:00',paidPrice:68000,unpaidPrice:68000}
  assert.match(answerChatbot('과잠 얼마야?',{events:[goods]}).text,/참가비는 68,000원입니다/)
})

test('an event listed by the bot is not mistaken for the event the user named',()=>{
  const fee={id:6,title:'학생회비 납부',status:'ALWAYS',startAt:'2026-01-01T00:00:00'}
  const recentMessages=[{role:'user',text:'환불 규정 알려줘'},{role:'assistant',text:'1. MT\n2. 학생회비 납부'}]
  const pending={intent:'refund',eventIds:[1]}
  const answer=answerChatbot('개강파티',{events:[mt,fee],recentMessages,pending})
  assert.equal(answer.title,'목록에서 골라 주세요')
  assert.match(answer.text,/'개강파티'은\(는\) 목록에 없는 행사/)
  assert.doesNotMatch(answer.text,/학생회비/)
  assert.deepEqual(answer.choices,['MT'])
})

test('a month with no new events still shows deadlines and ongoing items in that month',()=>{
  const y=new Date().getFullYear()
  const pastMt={id:1,title:'MT',status:'OPEN',startAt:`${y}-09-29T23:54:00`,endAt:`${y}-09-30T23:54:00`,applyEndAt:`${y}-11-20T23:54:00`}
  const fee={id:4,title:'학생회비 납부',status:'ALWAYS',startAt:`${y}-09-14T00:00:00`,endAt:`${y+1}-01-14T00:00:00`,applyEndAt:`${y+1}-01-14T00:00:00`}
  const answer=answerChatbot('11월 행사가 무엇이 있는가?',{events:[pastMt,fee]})
  assert.match(answer.text,/11월에 열리는 행사는 없습니다/)
  assert.match(answer.text,/신청이 마감되는 행사\n• MT · 신청 마감 11월 20일/)
  assert.match(answer.text,/진행 중\n• 학생회비 납부/)
})
