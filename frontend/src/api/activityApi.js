import { getJson, postJson } from './http'
export const activityApi = {
  participations: () => getJson('/participations/me', true),
  apply: (eventId, amount) => postJson(`/participations/events/${eventId}`, { amount }, true),
  cancel: (eventId, refundAmount) =>
    postJson(`/participations/events/${eventId}/cancel`, { refundAmount }, true),
  favorites: () => getJson('/favorites', true),
  toggleFavorite: (eventId) => postJson(`/favorites/${eventId}/toggle`, {}, true),
}
