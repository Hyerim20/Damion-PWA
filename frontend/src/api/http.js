export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'
const ACCESS_KEY = 'damoim.access-token'
const REFRESH_KEY = 'damoim.refresh-token'

// 로그인은 탭(앱)을 닫으면 끝나도록 sessionStorage에 둔다. 같은 탭에서 토스·카카오로 다녀오는 동안은 유지된다.
// 예전 버전이 localStorage에 남긴 토큰은 지워서 자동 로그인이 되지 않게 한다.
try {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
} catch {
  /* 저장소를 쓸 수 없는 환경 */
}

export const tokenStore = {
  access: () => sessionStorage.getItem(ACCESS_KEY),
  refresh: () => sessionStorage.getItem(REFRESH_KEY),
  set: ({ accessToken, refreshToken }) => {
    if (accessToken) sessionStorage.setItem(ACCESS_KEY, accessToken)
    if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken)
  },
  clear: () => {
    sessionStorage.removeItem(ACCESS_KEY)
    sessionStorage.removeItem(REFRESH_KEY)
  },
}

export const ADMIN_ONLY_MESSAGE =
  '관리자 기능은 학생회 관리자 전용 주소에서만 이용할 수 있습니다. 학생회 컴퓨터에서 접속해 주세요.'

export function friendlyError(response) {
  if (response.status === 403)
    return String(response.url).includes('/api/admin/')
      ? ADMIN_ONLY_MESSAGE
      : '접근 권한이 없습니다.'
  if (response.status >= 500) return '서버에 잠시 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
  return `요청을 처리하지 못했습니다. (${response.status})`
}

async function parse(response) {
  const text = await response.text()
  let body = {}
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      // JSON이 아닌 응답(예: Nginx의 403 HTML 페이지)을 화면에 그대로 보여 주지 않는다.
      body = { message: friendlyError(response) }
    }
  }
  if (!response.ok || body.success === false) {
    throw new Error(body.message || `API error ${response.status}`)
  }
  return body.data
}

export function accessTokenNeedsRefresh(skewSeconds = 30) {
  const token = tokenStore.access()
  if (!token) return true
  try {
    let raw = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    while (raw.length % 4) raw += '='
    const payload = JSON.parse(atob(raw))
    return !payload.exp || payload.exp * 1000 <= Date.now() + skewSeconds * 1000
  } catch {
    return true
  }
}
export function expireSession() {
  tokenStore.clear()
  window.dispatchEvent(new Event('damoim:session-expired'))
}
let refreshInFlight = null
export function refreshAccessToken() {
  if (refreshInFlight) return refreshInFlight
  const refreshToken = tokenStore.refresh()
  if (!refreshToken) {
    expireSession()
    return Promise.resolve(false)
  }
  refreshInFlight = (async () => {
    const response = await fetch(`${API_BASE}/auth/reissue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if ([400, 401, 403].includes(response.status)) {
      expireSession()
      return false
    }
    // Network/server failures must not destroy an otherwise valid session.
    const data = await parse(response)
    tokenStore.set(data)
    return true
  })().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

export async function request(
  path,
  { method = 'GET', body, headers = {}, auth = false, retry = true } = {},
) {
  if (auth && accessTokenNeedsRefresh() && !(await refreshAccessToken()))
    throw new Error('로그인이 만료되었습니다. 다시 로그인해 주세요.')
  const token = tokenStore.access()
  const finalHeaders = { Accept: 'application/json', ...headers }
  if (auth && token) finalHeaders.Authorization = `Bearer ${token}`
  if (body !== undefined && !(body instanceof FormData))
    finalHeaders['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    })
  } catch (error) {
    const localDevelopment = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    throw new Error(
      localDevelopment
        ? '백엔드 서버에 연결할 수 없습니다. Spring Boot가 8080 포트에서 실행 중인지 확인해 주세요.'
        : '현재 다모임 서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 잠시 후 다시 시도해 주세요.',
    )
  }
  if (response.status === 401 && auth && retry && (await refreshAccessToken()))
    return request(path, { method, body, headers, auth, retry: false })
  if (response.status === 401 && auth) {
    expireSession()
    throw new Error('로그인이 만료되었습니다. 다시 로그인해 주세요.')
  }
  return parse(response)
}

export const getJson = (path, auth = false) => request(path, { auth })
export const postJson = (path, body, auth = false) => request(path, { method: 'POST', body, auth })
export const putJson = (path, body, auth = false) => request(path, { method: 'PUT', body, auth })
export const patchJson = (path, body, auth = false) =>
  request(path, { method: 'PATCH', body, auth })
export const deleteJson = (path, auth = false) => request(path, { method: 'DELETE', auth })
export const postForm = (path, form, auth = false) =>
  request(path, { method: 'POST', body: form, auth })
