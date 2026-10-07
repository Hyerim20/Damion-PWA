import assert from 'node:assert/strict'

const base=process.env.DAMOIM_BASE_URL??'http://localhost:8091'
async function request(path,options={}){return fetch(base+path,{...options,signal:AbortSignal.timeout(10000)})}

for(const path of ['/','/events/1']){
  const response=await request(path)
  assert.equal(response.status,200,path)
  assert.match(await response.text(),/<div id="root">/,path)
}
const events=await request('/api/events')
assert.equal(events.status,200,'public events')
assert.equal((await events.json()).success,true)

assert.equal((await request('/admin')).status,403,'admin SPA is blocked')
assert.equal((await request('/api/admin/operations')).status,403,'admin API is blocked at Nginx')
assert.equal((await request('/actuator/health')).status,403,'actuator is blocked')

const demoLogin=await request('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'damoim@seoultech.ac.kr',password:'damoim1234'})})
assert.notEqual(demoLogin.status,200,'known local demo account must not exist publicly')

const providers=await request('/api/auth/providers')
assert.equal(providers.status,200)
const providerData=(await providers.json()).data
assert.equal(typeof providerData.kakao,'boolean','Kakao provider status')

console.log(`PASS: public pages, isolated data, admin/actuator blocks, provider configuration (${base})`)
