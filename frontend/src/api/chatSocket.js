import { Client } from '@stomp/stompjs'
import { API_BASE, tokenStore, refreshAccessToken, accessTokenNeedsRefresh } from './http'

function wsUrl(){
  const base=API_BASE.replace(/\/api\/?$/,'')
  return base.replace(/^http:/,'ws:').replace(/^https:/,'wss:')+'/ws'
}
export function connectChatSocket({conversationId,onMessage,onAdminActivity,onConnect,onDisconnect,onError}){
  const client=new Client({
    brokerURL:wsUrl(),
    connectHeaders:{Authorization:`Bearer ${tokenStore.access()}`},
    beforeConnect:async()=>{if(accessTokenNeedsRefresh())await refreshAccessToken();client.connectHeaders={Authorization:`Bearer ${tokenStore.access()}`}},
    reconnectDelay:2000,
    heartbeatIncoming:10000,
    heartbeatOutgoing:10000,
    onConnect:()=>{
      if(conversationId)client.subscribe(`/topic/chat/${conversationId}`,frame=>onMessage?.(JSON.parse(frame.body)))
      if(onAdminActivity)client.subscribe('/topic/admin/inquiries',frame=>onAdminActivity(JSON.parse(frame.body)))
      onConnect?.()
    },
    onDisconnect:()=>onDisconnect?.(),
    onWebSocketClose:()=>onDisconnect?.(),
    onStompError:frame=>onError?.(new Error(frame.headers?.message||'실시간 채팅 연결 오류')),
    onWebSocketError:()=>onError?.(new Error('실시간 채팅 서버에 연결할 수 없습니다.')),
  })
  client.activate()
  return {
    send:(id,content,close=false)=>{if(!client.connected)throw new Error('실시간 채팅 연결이 아직 준비되지 않았습니다.');client.publish({destination:'/app/chat.send',body:JSON.stringify({conversationId:Number(id),content,close})})},
    close:()=>client.deactivate(),
    connected:()=>client.connected,
  }
}
