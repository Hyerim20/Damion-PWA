import test from 'node:test'
import assert from 'node:assert/strict'
import {answerChatbot} from './chatbotEngine.js'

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
