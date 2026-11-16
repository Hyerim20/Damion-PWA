import { postJson } from './http'

export const chatbotApi={send:message=>postJson('/chatbot/messages',{message},true)}
