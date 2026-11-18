import { getJson } from './http'

export const homeApi = {
  events: () => getJson('/events'),
  notices: () => getJson('/notices'),
  calendar: (year, month) => getJson(`/calendar?year=${year}&month=${month}`),
}
