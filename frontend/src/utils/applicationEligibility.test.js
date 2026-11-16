import test from 'node:test'
import assert from 'node:assert/strict'
import { applicationBlockReason, eventIsFull } from './applicationEligibility.js'

const event = {
  status: 'OPEN',
  applyStartAt: '2026-09-16T09:00:00',
  applyEndAt: '2026-09-20T18:00:00',
  capacity: 10,
  appliedCount: 0,
}
test('blocks before the Korean application start time', () => {
  assert.equal(
    applicationBlockReason(event, new Date('2026-09-15T23:59:59+09:00').getTime()),
    '아직 신청 기간이 아닙니다.',
  )
})
test('activates exactly at the application start time', () => {
  assert.equal(applicationBlockReason(event, new Date('2026-09-16T09:00:00+09:00').getTime()), '')
})
test('blocks after end but sends full events to the waitlist flow', () => {
  assert.equal(
    applicationBlockReason(event, new Date('2026-09-20T18:00:01+09:00').getTime()),
    '신청 기간이 종료되었습니다.',
  )
  const full = { ...event, appliedCount: 10 }
  assert.equal(applicationBlockReason(full, new Date('2026-09-17T12:00:00+09:00').getTime()), '')
  assert.equal(eventIsFull(full), true)
})
