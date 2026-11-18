import { deleteJson, getJson, patchJson, postForm, postJson, putJson } from './http'

export const adminServerApi = {
  dashboard: () => getJson('/admin/dashboard', true),
  sendPromotion: (type, targetId) =>
    postJson(`/admin/dashboard/recommendations/${type}/${targetId}/notify`, {}, true),
  events: () => getJson('/admin/events', true),
  participations: (eventId = null) =>
    getJson(`/admin/participations${eventId ? `?eventId=${eventId}` : ''}`, true),
  cancellations: () => getJson('/admin/participations/cancellations', true),
  allowReapply: (id) => postJson(`/admin/participations/${id}/allow-reapply`, {}, true),

  feePayers: () => getJson('/admin/fee-payers', true),
  updateFeePayer: (id, data) => patchJson(`/admin/fee-payers/${id}`, data, true),
  uploadFeeCsv: (file) => {
    const form = new FormData()
    form.append('file', file)
    return postForm('/admin/fee-payers/upload', form, true)
  },

  createEvent: (data) => postJson('/admin/events', data, true),
  updateEvent: (id, data) => putJson(`/admin/events/${id}`, data, true),
  deleteEvent: (id) => deleteJson(`/admin/events/${id}`, true),

  createNotice: (data) => postJson('/admin/notices', data, true),
  updateNotice: (id, data) => putJson(`/admin/notices/${id}`, data, true),
  deleteNotice: (id) => deleteJson(`/admin/notices/${id}`, true),

  createSurvey: (data) => postJson('/admin/surveys', data, true),
  updateSurvey: (id, data) => putJson(`/admin/surveys/${id}`, data, true),
  deleteSurvey: (id) => deleteJson(`/admin/surveys/${id}`, true),

  createCalendarItem: (data) => postJson('/admin/calendar', data, true),
  updateCalendarItem: (id, data) => putJson(`/admin/calendar/${id}`, data, true),
  deleteCalendarItem: (id) => deleteJson(`/admin/calendar/${id}`, true),

  createSpending: (data) => postJson('/admin/spending', data, true),
  updateSpending: (id, data) => putJson(`/admin/spending/${id}`, data, true),
  deleteSpending: (id) => deleteJson(`/admin/spending/${id}`, true),
}
