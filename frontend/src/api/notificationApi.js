import { getJson, patchJson, postJson } from './http'
export const notificationApi = {
  all: () => getJson('/notifications', true),
  preview: () => getJson('/notifications/unread-preview', true),
  count: () => getJson('/notifications/unread-count', true),
  promotionPreview: () => postJson('/notifications/promotion-preview', {}, true),
  read: (id) => patchJson(`/notifications/${id}/read`, {}, true),
  readAll: () => patchJson('/notifications/read-all', {}, true),
}
