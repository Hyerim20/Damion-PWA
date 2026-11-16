import { getJson, putJson } from './http'
export const userApi = {
  me: () => getJson('/users/me', true),
  updateProfile: (data) => putJson('/users/me', data, true),
}
