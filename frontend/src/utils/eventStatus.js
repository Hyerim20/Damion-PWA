export const eventStatusLabel = (status) =>
  ({
    SCHEDULED: '신청 예정',
    OPEN: '신청 가능',
    CLOSED: '마감',
    ALWAYS: '상시 진행',
  })[status] ?? status

export const eventStatusTone = (status) =>
  ({
    SCHEDULED: 'blue',
    OPEN: 'green',
    CLOSED: 'gray',
    ALWAYS: 'purple',
  })[status] ?? 'gray'
