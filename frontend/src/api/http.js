const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

export async function getJson(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' }
  })
  if (!response.ok) throw new Error(`API error ${response.status}`)
  const body = await response.json()
  return body.data
}
