import test from 'node:test'
import assert from 'node:assert/strict'
import { answerChatbot, refundRate } from './chatbotEngine.js'

// 규칙은 '내 정보'가 필요한 답만 하고, 행사 자체에 대한 질문은 Gemini로 넘긴다(resolved=false).
const mt = {
  id: 1,
  title: 'MT',
  status: 'OPEN',
  startAt: '2099-11-01T10:00:00',
  location: '가평',
  paidPrice: 30000,
  unpaidPrice: 50000,
}
const party = {
  id: 2,
  title: '개강파티',
  status: 'OPEN',
  startAt: '2099-12-05T18:00:00',
  paidPrice: 0,
  unpaidPrice: 0,
}
const events = [mt, party]
const paidMt = { eventId: 1, title: 'MT', status: 'PAID', amount: 30000 }
const appliedParty = { eventId: 2, title: '개강파티', status: 'APPLIED', amount: 0 }

test('questions about the events themselves go to Gemini, which has every event in the database', () => {
  for (const q of [
    '11월',
    '11월 행사가 무엇이 있는가?',
    'MT 마감 언제야?',
    'MT 얼마야?',
    '행사 얼마야?',
    '과잠 언제 나와?',
    '학생회실 어디야?',
    '지금 신청 가능한 행사가 뭐야?',
    '학생회비 얼마야?',
  ]) {
    const answer = answerChatbot(q, { events, applications: [paidMt] })
    assert.equal(answer.resolved, false, q)
    assert.notEqual(answer.topic, 'human', q)
  }
})

test('an old event in the conversation is not carried over to an unrelated message', () => {
  const answer = answerChatbot('11월', {
    events,
    recentMessages: [{ role: 'user', text: 'MT 얼마야?' }],
  })
  assert.equal(answer.resolved, false)
})

test('answers payment status from the signed-in user applications', () => {
  const answer = answerChatbot('MT 결제 됐어?', { events, applications: [paidMt] })
  assert.match(answer.text, /결제까지 완료/)
  assert.equal(answer.action.to, '/mypage/payments')
  const all = answerChatbot('내 결제 상태 확인해줘', {
    events,
    applications: [paidMt, appliedParty],
  })
  assert.match(all.text, /MT/)
  assert.match(all.text, /개강파티/)
})

test('answers the waiting position and how to cancel a waitlist spot', () => {
  const applications = [{ eventId: 2, title: '개강파티', status: 'WAITING', waitingPosition: 3 }]
  assert.match(answerChatbot('내 대기 순번 알려줘', { applications }).text, /대기 3번/)
  assert.equal(answerChatbot('대기를 취소하고 싶어', { applications }).title, '대기 취소 안내')
})

test('refund question without an event lists my applications and waits for the choice', () => {
  const applications = [paidMt, appliedParty]
  const ask = answerChatbot('환불 규정 알려줘', { events, applications })
  assert.equal(ask.pending.intent, 'refund')
  assert.deepEqual(ask.choices, ['MT', '개강파티'])
  assert.equal(ask.resolved, true)
  const answer = answerChatbot('MT', { events, applications, pending: ask.pending })
  assert.equal(answer.title, 'MT 환불 규정')
  assert.match(answer.text, /30,000원을 결제했고, 지금 취소하면 100% 환불로 30,000원/)
  assert.doesNotMatch(answer.text, /개강파티/)
  assert.equal(
    answerChatbot('2번', { events, applications, pending: ask.pending }).title,
    '개강파티 환불 규정',
  )
})

test('refund question with one application answers for that event directly', () => {
  const answer = answerChatbot('환불 규정 알려줘', { events, applications: [appliedParty] })
  assert.equal(answer.title, '개강파티 환불 규정')
  assert.match(answer.text, /무료/)
})

test('refund question with no applications goes to Gemini', () => {
  assert.equal(answerChatbot('환불 규정 알려줘', { events, applications: [] }).resolved, false)
})

test('a pick that is not in the list re-asks instead of choosing another event', () => {
  const recentMessages = [
    { role: 'user', text: '환불 규정 알려줘' },
    { role: 'assistant', text: '1. MT\n2. 학생회비 납부' },
  ]
  const answer = answerChatbot('캡스톤', {
    events,
    recentMessages,
    pending: { intent: 'refund', eventIds: [1] },
  })
  assert.equal(answer.title, '목록에서 골라 주세요')
  assert.deepEqual(answer.choices, ['MT'])
})

test('refund rate matches the server rule (7 days 100%, 1 day 70%, then 0%)', () => {
  const now = Date.parse('2026-11-01T00:00:00'),
    day = 86400000
  assert.equal(refundRate(new Date(now + 8 * day).toISOString(), now), 100)
  assert.equal(refundRate(new Date(now + 3 * day).toISOString(), now), 70)
  assert.equal(refundRate(new Date(now + day / 2).toISOString(), now), 0)
})

test('lists open surveys for natural-language questions', () => {
  const answer = answerChatbot('지금 할 수 있는 투표 있어?', {
    surveys: [{ id: 2, title: '과잠 디자인 투표', status: 'OPEN', endAt: '2099-12-01T18:00:00' }],
  })
  assert.match(answer.text, /과잠 디자인 투표/)
})
