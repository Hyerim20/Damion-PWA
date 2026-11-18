import test from 'node:test'
import assert from 'node:assert/strict'
import { loadBotHistory, saveBotHistory } from './botHistory.js'

function memoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

const conversation = (id, text) => ({
  id,
  type: 'BOT',
  messages: [{ id: `${id}-1`, role: 'user', text }],
})

test('stores AI chat history separately for each signed-in user', () => {
  const storage = memoryStorage()
  saveBotHistory(101, [conversation('bot-a', '첫 사용자 질문')], 'bot-a', storage)
  saveBotHistory(202, [conversation('bot-b', '두 번째 사용자 질문')], 'bot-b', storage)
  assert.equal(loadBotHistory(101, storage).conversations[0].messages[0].text, '첫 사용자 질문')
  assert.equal(
    loadBotHistory(202, storage).conversations[0].messages[0].text,
    '두 번째 사용자 질문',
  )
})

test('does not return another user history or non-bot conversations', () => {
  const storage = memoryStorage()
  saveBotHistory(
    101,
    [conversation('bot-a', '개인 질문'), { id: 1, type: 'HUMAN' }],
    'bot-a',
    storage,
  )
  assert.equal(loadBotHistory(202, storage), null)
  assert.equal(loadBotHistory(101, storage).conversations.length, 1)
})
