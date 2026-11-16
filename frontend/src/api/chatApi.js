import { getJson, postJson, patchJson } from './http'
export const chatApi = {
  mine: () => getJson('/chat/conversations', true),
  create: (sourceBotConversationId, initialMessage = '') =>
    postJson('/chat/conversations', { sourceBotConversationId, initialMessage }, true),
  one: (id) => getJson(`/chat/conversations/${id}`, true),
  send: (id, content) =>
    postJson(
      `/chat/conversations/${id}/messages`,
      { conversationId: Number(id), content, close: false },
      true,
    ),
  adminAll: () => getJson('/admin/chat/conversations', true),
  adminOne: (id) => getJson(`/admin/chat/conversations/${id}`, true),
  adminSend: (id, content, close = false) =>
    postJson(
      `/admin/chat/conversations/${id}/messages?close=${close}`,
      { conversationId: Number(id), content, close },
      true,
    ),
  adminClose: (id) => patchJson(`/admin/chat/conversations/${id}/close`, {}, true),
}
export const mapServerConversation = (c) => ({
  ...c,
  id: String(c.id),
  type: 'HUMAN',
  updatedAt: c.updatedAt,
  preview: c.messages?.at(-1)?.text ?? '학생회 상담',
  messages: c.messages ?? [],
})
