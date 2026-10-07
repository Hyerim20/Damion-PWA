// Local presentation helper: sends sustained read traffic only to the local preview.
const baseUrl = process.argv[2] || 'http://localhost:8090'
const requestsPerSecond = Math.min(80, Math.max(1, Number(process.argv[3] || 45)))
const seconds = Math.min(40, Math.max(10, Number(process.argv[4] || 20)))

if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(baseUrl)) {
  throw new Error('안전을 위해 localhost 주소에서만 실행할 수 있습니다.')
}

console.log(`${seconds}초 동안 초당 ${requestsPerSecond}개 요청을 보냅니다.`)
console.log('동시에 관리자 > 서비스 운영 현황을 열어 두면 NORMAL → BUSY 전환을 볼 수 있습니다.')

const startedAt = Date.now()
let ok = 0
let failed = 0
for (let tick = 0; tick < seconds; tick += 1) {
  const target = startedAt + tick * 1000
  const delay = target - Date.now()
  if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay))
  const results = await Promise.allSettled(Array.from({ length: requestsPerSecond }, (_, index) =>
    fetch(`${baseUrl}/api/events?trafficDemo=${tick}-${index}`, { signal: AbortSignal.timeout(5000) })
  ))
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.ok) ok += 1
    else failed += 1
  }
  process.stdout.write(`\r${tick + 1}/${seconds}초 · 성공 ${ok} · 실패 ${failed}`)
}

console.log('\n부하 생성이 끝났습니다. 서버는 안정 상태가 이어지면 RECOVERY를 거쳐 NORMAL로 자동 복귀합니다.')
