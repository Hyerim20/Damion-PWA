import assert from 'node:assert/strict'

const base=process.env.DAMOIM_BASE_URL??'http://localhost:8090'
async function call(path,{token,body,method=body?'POST':'GET'}={}){
  const response=await fetch(base+path,{method,headers:{...(body&&{'Content-Type':'application/json'}),...(token&&{Authorization:`Bearer ${token}`})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(10000)})
  let json={};try{json=await response.json()}catch{}
  return {response,json}
}
async function login(email,password){
  const {response,json}=await call('/api/auth/login',{body:{email,password}})
  assert.equal(response.status,200,`${email} login: ${json.message??''}`)
  return json.data
}
async function logout(session){
  const {response}=await call('/api/auth/logout',{body:{refreshToken:session.refreshToken}})
  assert.equal(response.status,200,'logout')
}

const first=await login('damoim@seoultech.ac.kr','damoim1234')
const second=await login('damoim@seoultech.ac.kr','damoim1234')
assert.notEqual(first.refreshToken,second.refreshToken,'device sessions must be independent')

const firstRefresh=await call('/api/auth/reissue',{body:{refreshToken:first.refreshToken}})
const secondRefresh=await call('/api/auth/reissue',{body:{refreshToken:second.refreshToken}})
assert.equal(firstRefresh.response.status,200,'first session reissue')
assert.equal(secondRefresh.response.status,200,'second session reissue')

await logout(first)
assert.equal((await call('/api/users/me',{token:first.accessToken})).response.status,401,'logout revokes only its access session')
assert.equal((await call('/api/users/me',{token:second.accessToken})).response.status,200,'other device remains logged in')

const queue=await call('/api/queue/join',{token:second.accessToken,body:{}})
assert.equal(queue.response.status,200,'queue join')
assert.equal(queue.json.data.admitted,true,'normal traffic admits immediately')

const payment=await call('/api/payments/config',{token:second.accessToken})
assert.equal(payment.response.status,200,'payment config')
assert.equal(typeof payment.json.data.enabled,'boolean')
assert.equal((await call('/api/admin/operations',{token:second.accessToken})).response.status,403,'student cannot read operations')

const admin=await login('admin@seoultech.ac.kr','admin1234')
const operations=await call('/api/admin/operations',{token:admin.accessToken})
assert.equal(operations.response.status,200,'admin operations')
for(const key of ['mode','requestsPerSecond','averageMs','errorRate','waiting','eventWaitlist','paymentRequired','pendingPayments','reviewPayments','outboxPending','outboxDead'])assert.ok(key in operations.json.data,key)
const adminEvents=await call('/api/admin/events',{token:admin.accessToken})
assert.equal(adminEvents.response.status,200,'admin events')
const now=Date.now()
for(const event of adminEvents.json.data){
  const start=event.applyStartAt&&new Date(`${event.applyStartAt}+09:00`).getTime()
  const end=event.applyEndAt&&new Date(`${event.applyEndAt}+09:00`).getTime()
  if(event.status==='OPEN'){
    if(start)assert.ok(now>=start,`${event.title} must not be OPEN before applications start`)
    if(end)assert.ok(now<=end,`${event.title} must not be OPEN after applications end`)
  }
  if(event.status==='SCHEDULED')assert.ok(start&&now<start,`${event.title} scheduled boundary`)
}

await logout(second)
await logout(admin)
console.log(`PASS: independent sessions, selective logout, adaptive queue, waitlist metrics, payment config, role guard, operations dashboard, event lifecycle (${base})`)
