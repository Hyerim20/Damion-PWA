import { postJson, tokenStore } from './http'
export const authApi = {
  sendCode: (email) => postJson('/auth/email/send-code', { email }),
  verifyCode: (email, code) => postJson('/auth/email/verify-code', { email, code }),
  signup: (data) => postJson('/auth/signup', data),
  async login(data) {
    const result = await postJson('/auth/login', data)
    tokenStore.set(result)
    return result
  },
  async signupAndLogin(data) {
    const result = await postJson('/auth/signup', data)
    tokenStore.set(result)
    return result
  },
  async logout() {
    const refreshToken = tokenStore.refresh()
    try {
      if (refreshToken) await postJson('/auth/logout', { refreshToken })
    } finally {
      tokenStore.clear()
    }
  },
  hasToken: () => Boolean(tokenStore.access()),
  clear: () => tokenStore.clear(),
}
