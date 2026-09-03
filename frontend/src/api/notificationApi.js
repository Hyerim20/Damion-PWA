import { getJson, patchJson } from './http'
export const notificationApi={
  all:()=>getJson('/notifications',true),
  preview:()=>getJson('/notifications/unread-preview',true),
  count:()=>getJson('/notifications/unread-count',true),
  read:id=>patchJson(`/notifications/${id}/read`,{},true),
  readAll:()=>patchJson('/notifications/read-all',{},true),
}
