import { API_BASE, tokenStore, refreshAccessToken, getJson } from './http'
export function openNotificationStream(onNotification, onError) {
  if (window.location.hostname.endsWith('.trycloudflare.com')) {
    let active = true
    const timer = setInterval(
      () =>
        getJson('/notifications', true)
          .then((items) => {
            if (active) items.forEach(onNotification)
          })
          .catch(onError),
      15000,
    )
    return () => {
      active = false
      clearInterval(timer)
    }
  }
  const controller = new AbortController()
  let stopped = false
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const connect = async () => {
    while (!stopped) {
      if (!tokenStore.access() && !tokenStore.refresh()) break
      try {
        let res = await fetch(`${API_BASE}/notifications/stream`, {
          headers: { Accept: 'text/event-stream', Authorization: `Bearer ${tokenStore.access()}` },
          signal: controller.signal,
        })
        if (res.status === 401 && (await refreshAccessToken()))
          res = await fetch(`${API_BASE}/notifications/stream`, {
            headers: {
              Accept: 'text/event-stream',
              Authorization: `Bearer ${tokenStore.access()}`,
            },
            signal: controller.signal,
          })
        if (!res.ok) throw new Error(`알림 스트림 연결 실패 (${res.status})`)
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        while (!stopped) {
          const { done, value } = await reader.read()
          if (done) break
          buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, '\n')
          let idx
          while ((idx = buffer.indexOf('\n\n')) >= 0) {
            const block = buffer.slice(0, idx)
            buffer = buffer.slice(idx + 2)
            let event = 'message',
              data = ''
            for (const line of block.split('\n')) {
              if (line.startsWith('event:')) event = line.slice(6).trim()
              if (line.startsWith('data:')) data += line.slice(5).trim()
            }
            if (event === 'notification' && data) {
              try {
                onNotification?.(JSON.parse(data))
              } catch {}
            }
          }
        }
      } catch (e) {
        if (stopped || e.name === 'AbortError') break
        onError?.(e)
      }
      if (!stopped) await wait(2000)
    }
  }
  connect()
  return () => {
    stopped = true
    controller.abort()
  }
}
