// Run only against the isolated local preview stack (creates a login session).
import assert from 'node:assert/strict'

const base = process.env.DAMOIM_BASE_URL ?? 'http://localhost:8090'
async function request(path, options = {}) {
  return fetch(base + path, { ...options, signal: AbortSignal.timeout(10000) })
}
for (const path of ['/', '/events/1']) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  assert.match(await response.text(), /<div id="root">/, path)
}
for (const path of ['/api/health', '/api/events']) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  assert.equal((await response.json()).success, true, path)
}
assert.equal((await request('/api/users/me')).status, 401)

if(!process.env.SMOKE_TEST_EMAIL||!process.env.SMOKE_TEST_PASSWORD){
 console.log('PASS: SPA routing, health, events, unauthorized profile. Auth checks skipped: use a dedicated test account.')
 process.exit(0)
}
const response = await request('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: process.env.SMOKE_TEST_EMAIL, password: process.env.SMOKE_TEST_PASSWORD })
})
assert.equal(response.status, 200, 'preview demo login')
const { data: session } = await response.json()
assert.ok(session.accessToken)
try {
  const headers = { Authorization: `Bearer ${session.accessToken}` }
  const me = await request('/api/users/me', { headers })
  assert.equal(me.status, 200)
  assert.equal((await me.json()).data.email, process.env.SMOKE_TEST_EMAIL)
  assert.equal((await request('/api/admin/events', { headers })).status, 403)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const stream = await fetch(base + '/api/sync/public-stream', { signal: controller.signal })
    assert.equal(stream.status, 200)
    assert.match(stream.headers.get('content-type'), /text\/event-stream/)
    const { value, done } = await stream.body.getReader().read()
    assert.equal(done, false)
    assert.ok(value.length, 'SSE first event passes through Nginx')
  } finally {
    clearTimeout(timeout)
    controller.abort()
  }
} finally {
  const logout = await request('/api/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken })
  })
  assert.equal(logout.status, 200)
}
console.log('PASS: SPA routing, health, events, login, user profile, admin denial, SSE, logout')
