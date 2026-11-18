import test from 'node:test'
import assert from 'node:assert/strict'
import { surveyLifecycle, surveyStatusLabel } from './surveyStatus.js'
const survey = {
  status: 'OPEN',
  startAt: '2026-09-21T10:00:00+09:00',
  endAt: '2026-09-21T18:00:00+09:00',
}
test('survey lifecycle follows participation dates', () => {
  assert.equal(
    surveyLifecycle(survey, new Date('2026-09-21T09:59:59+09:00').getTime()),
    'SCHEDULED',
  )
  assert.equal(surveyLifecycle(survey, new Date('2026-09-21T10:00:00+09:00').getTime()), 'OPEN')
  assert.equal(surveyLifecycle(survey, new Date('2026-09-21T18:00:01+09:00').getTime()), 'CLOSED')
})
test('manually closed survey stays closed', () => {
  assert.equal(
    surveyLifecycle(
      { ...survey, status: 'CLOSED' },
      new Date('2026-09-21T12:00:00+09:00').getTime(),
    ),
    'CLOSED',
  )
  assert.equal(surveyStatusLabel('CLOSED'), '종료')
})
