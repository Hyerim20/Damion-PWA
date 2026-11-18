import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeEvent } from './eventViewModel.js'

test('new server event can render without optional detail arrays', () => {
  const event = normalizeEvent({
    id: 6,
    title: '새 이벤트',
    summary: '행사 안내',
    imageUrl: '/assets/home/event-mt.webp',
  })
  assert.equal(event.description, '행사 안내')
  assert.deepEqual(event.benefits, [])
  assert.deepEqual(event.refundPolicies, [])
})

test('seeded event keeps detail content absent from server response', () => {
  const event = normalizeEvent(
    { id: 1, title: '행사', summary: '서버 요약' },
    {
      title: '행사',
      description: '상세 설명',
      benefits: ['혜택'],
      refundPolicies: [{ label: '전액', rate: 100 }],
    },
  )
  assert.equal(event.description, '상세 설명')
  assert.deepEqual(event.benefits, ['혜택'])
  assert.deepEqual(event.refundPolicies, [{ label: '전액', rate: 100 }])
})
