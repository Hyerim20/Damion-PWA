import test from 'node:test'
import assert from 'node:assert/strict'
import { eventStatusLabel, eventStatusTone } from './eventStatus.js'

test('renders automatic event lifecycle states in Korean', () => {
  assert.equal(eventStatusLabel('SCHEDULED'), '신청 예정')
  assert.equal(eventStatusLabel('OPEN'), '신청 가능')
  assert.equal(eventStatusLabel('CLOSED'), '마감')
  assert.equal(eventStatusTone('CLOSED'), 'gray')
})
