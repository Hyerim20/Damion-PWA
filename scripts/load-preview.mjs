// Local-only load measurement. Never points at Toss, Kakao, or the public tunnel.
import fs from 'node:fs/promises'
const count=Number(process.env.LOAD_REQUESTS||300),concurrency=Number(process.env.LOAD_CONCURRENCY||30)
if(count>2000||concurrency>100||count<1||concurrency<1)throw new Error('Allowed: 1–2000 requests, 1–100 concurrency')
let next=0;const timings=[],codes={};const start=performance.now()
await Promise.all(Array.from({length:concurrency},async()=>{while(next++<count){const t=performance.now();try{const r=await fetch('http://localhost:8090/api/events',{signal:AbortSignal.timeout(15000)});await r.arrayBuffer();codes[r.status]=(codes[r.status]||0)+1}catch{codes.network=(codes.network||0)+1}timings.push(performance.now()-t)}}))
timings.sort((a,b)=>a-b)
const report={timestamp:new Date().toISOString(),requests:count,concurrency,durationMs:performance.now()-start,codes,p50Ms:timings[Math.floor(timings.length*.5)],p95Ms:timings[Math.floor(timings.length*.95)],maxMs:timings.at(-1)}
await fs.mkdir('docs/verification',{recursive:true});await fs.writeFile('docs/verification/load-report.json',JSON.stringify(report,null,2));console.log(report)
