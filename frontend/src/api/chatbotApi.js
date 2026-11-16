import { postJson } from './http'

export const chatbotApi = {
  send: (message, history = []) => postJson('/chatbot/messages', { message, history }, true),
}
