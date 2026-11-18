// Server LocalDateTime values represent Korean event times.
const timestamp = (value) =>
  new Date(/[zZ]$|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}+09:00`).getTime()
export function applicationBlockReason(event, now = Date.now()) {
  if (!event) return '이벤트 정보를 확인할 수 없습니다.'
  if (event.status === 'CLOSED') return '마감된 이벤트입니다.'
  if (event.applyStartAt && now < timestamp(event.applyStartAt)) return '아직 신청 기간이 아닙니다.'
  if (event.applyEndAt && now > timestamp(event.applyEndAt)) return '신청 기간이 종료되었습니다.'
  return ''
}

export function eventIsFull(event) {
  return event?.capacity != null && (event.appliedCount ?? 0) >= event.capacity
}
