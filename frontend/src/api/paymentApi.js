import { getJson, postJson } from './http'
export const paymentApi = {
  config: () => getJson('/payments/config', true),
  create: (eventId) => postJson(`/payments/orders/events/${eventId}`, {}, true),
  orders: () => getJson('/payments/orders', true),
  order: (id) => getJson(`/payments/orders/${encodeURIComponent(id)}`, true),
  confirm: (data) => postJson('/payments/confirm', data, true),
  cancel: (id) => postJson(`/payments/orders/${encodeURIComponent(id)}/cancel`, {}, true),
  refund: (eventId) => getJson(`/payments/refund-preview/${eventId}`, true),
}
export async function waitForAdmission(onChange, signal) {
  while (!signal?.aborted) {
    const state = await postJson('/queue/join', {}, true)
    onChange?.(state)
    if (state.admitted) return
    await new Promise((resolve) => {
      const timer = setTimeout(done, 3000)
      function done() {
        clearTimeout(timer)
        signal?.removeEventListener('abort', done)
        resolve()
      }
      signal?.addEventListener('abort', done, { once: true })
    })
  }
  throw new Error('대기를 중단했습니다.')
}
let sdkPromise
const tossSdkSelector = 'script[data-damoim-toss-sdk="v2"]'
function clearStaleTossSdk() {
  document
    .querySelectorAll('script[src*="js.tosspayments.com"]')
    .forEach((script) => script.remove())
  try {
    delete window.TossPayments
  } catch {
    window.TossPayments = undefined
  }
}
export function loadToss() {
  const managedScript = document.querySelector(tossSdkSelector)
  if (typeof window.TossPayments === 'function' && managedScript)
    return Promise.resolve(window.TossPayments)
  // A PWA update can replace the app bundle while an older SDK global remains in the open tab.
  if (!managedScript) {
    clearStaleTossSdk()
    sdkPromise = null
  }
  if (!sdkPromise)
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://js.tosspayments.com/v2/standard'
      script.dataset.damoimTossSdk = 'v2'
      script.onload = () =>
        typeof window.TossPayments === 'function'
          ? resolve(window.TossPayments)
          : ((sdkPromise = null), reject(new Error('토스 SDK 초기화 함수를 찾지 못했습니다.')))
      script.onerror = () => {
        sdkPromise = null
        script.remove()
        reject(new Error('결제창을 불러오지 못했습니다.'))
      }
      document.head.appendChild(script)
    })
  return sdkPromise
}
