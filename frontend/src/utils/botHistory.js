const BOT_HISTORY_PREFIX = 'damoim.bot-history.v1'

const storageKey = (userId) => `${BOT_HISTORY_PREFIX}.${String(userId)}`

export function loadBotHistory(userId, storage = globalThis.localStorage) {
  if (userId === null || userId === undefined || !storage) return null
  const key = storageKey(userId)
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    const saved = JSON.parse(raw)
    const conversations = Array.isArray(saved.conversations)
      ? saved.conversations.filter((c) => c?.type === 'BOT')
      : []
    if (!conversations.length) return null
    const activeBotConversationId = conversations.some(
      (c) => String(c.id) === String(saved.activeBotConversationId),
    )
      ? saved.activeBotConversationId
      : conversations[0].id
    return { conversations, activeBotConversationId }
  } catch {
    storage.removeItem(key)
    return null
  }
}

export function saveBotHistory(
  userId,
  conversations,
  activeBotConversationId,
  storage = globalThis.localStorage,
) {
  if (userId === null || userId === undefined || !storage) return
  const bots = (conversations ?? []).filter((c) => c?.type === 'BOT')
  if (!bots.length) return
  const active = bots.some((c) => String(c.id) === String(activeBotConversationId))
    ? activeBotConversationId
    : bots[0].id
  storage.setItem(
    storageKey(userId),
    JSON.stringify({ conversations: bots, activeBotConversationId: active }),
  )
}

export function removeBotHistory(userId, storage = globalThis.localStorage) {
  if (userId === null || userId === undefined || !storage) return
  storage.removeItem(storageKey(userId))
}
