import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const source = (await fs.readFile(new URL('./http.js', import.meta.url), 'utf8')).replace(
  "import.meta.env.VITE_API_BASE_URL ?? '/api'",
  "'/api'",
)
async function setup() {
  const storage = () => {
    const data = new Map()
    return {
      getItem: (k) => data.get(k),
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    }
  }
  globalThis.localStorage = storage()
  globalThis.sessionStorage = storage()
  globalThis.window = new EventTarget()
  return import(
    'data:text/javascript;base64,' + Buffer.from(source + '\n//' + Math.random()).toString('base64')
  )
}
const ok = (data) => new Response(JSON.stringify({ success: true, data }), { status: 200 })
const access = () => `x.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.x`
test('concurrent expired requests share one refresh and use the new access token', async () => {
  const api = await setup()
  api.tokenStore.set({ accessToken: 'expired', refreshToken: 'refresh' })
  let refreshes = 0,
    requests = 0
  const fresh = access()
  globalThis.fetch = async (url, opts) => {
    if (url.endsWith('/auth/reissue')) {
      refreshes++
      await new Promise((r) => setTimeout(r, 10))
      return ok({ accessToken: fresh, refreshToken: 'rotated' })
    }
    requests++
    assert.equal(opts.headers.Authorization, `Bearer ${fresh}`)
    return ok({ done: true })
  }
  await Promise.all([api.postJson('/cancel', {}, true), api.getJson('/me', true)])
  assert.equal(refreshes, 1)
  assert.equal(requests, 2)
})
test('rejected refresh expires UI session and never submits cancellation', async () => {
  const api = await setup()
  api.tokenStore.set({ accessToken: 'expired', refreshToken: 'revoked' })
  let expired = 0,
    calls = 0
  window.addEventListener('damoim:session-expired', () => expired++)
  globalThis.fetch = async () => {
    calls++
    return new Response('{}', { status: 400 })
  }
  await assert.rejects(api.postJson('/cancel', {}, true), /다시 로그인/)
  assert.equal(calls, 1)
  assert.equal(expired, 1)
  assert.equal(api.tokenStore.access(), undefined)
})
test('temporary refresh failure preserves stored credentials', async () => {
  const api = await setup()
  api.tokenStore.set({ refreshToken: 'valid' })
  globalThis.fetch = async () => {
    throw new Error('network unavailable')
  }
  await assert.rejects(api.refreshAccessToken(), /network unavailable/)
  assert.equal(api.tokenStore.refresh(), 'valid')
})

test('non-JSON error pages become friendly Korean messages instead of raw HTML', async () => {
  const { friendlyError, ADMIN_ONLY_MESSAGE } = await import(
    'data:text/javascript,' + encodeURIComponent(source)
  )
  assert.equal(
    friendlyError({ status: 403, url: 'https://x.dev/api/admin/events' }),
    ADMIN_ONLY_MESSAGE,
  )
  assert.equal(
    friendlyError({ status: 403, url: 'https://x.dev/api/events' }),
    '접근 권한이 없습니다.',
  )
  assert.match(
    friendlyError({ status: 502, url: 'https://x.dev/api/events' }),
    /서버에 잠시 연결할 수 없습니다/,
  )
})
