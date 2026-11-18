const time = (value) => {
  const parsed = new Date(value).getTime()
  return Number.isFinite(parsed) ? parsed : null
}

export function surveyLifecycle(survey, now = Date.now()) {
  const stored = String(survey?.status || 'OPEN').toUpperCase()
  if (!['OPEN', 'SCHEDULED'].includes(stored)) return 'CLOSED'
  const start = time(survey?.startAt),
    end = time(survey?.endAt)
  if (start !== null && now < start) return 'SCHEDULED'
  if (end !== null && now > end) return 'CLOSED'
  return 'OPEN'
}
export const surveyStatusLabel = (status) =>
  ({ SCHEDULED: '참여 예정', OPEN: '진행 중', CLOSED: '종료' })[status] || '종료'
export const surveyStatusTone = (status) =>
  ({ SCHEDULED: 'blue', OPEN: 'orange', CLOSED: 'gray' })[status] || 'gray'
export const surveyActionText = (status) =>
  ({ SCHEDULED: '설문 시작 전', OPEN: '설문 참여하기 →', CLOSED: '종료된 설문' })[status] ||
  '종료된 설문'
