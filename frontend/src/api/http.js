export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'
const ACCESS_KEY='damoim.access-token'
const REFRESH_KEY='damoim.refresh-token'

export const tokenStore={
  access:()=>localStorage.getItem(ACCESS_KEY),
  refresh:()=>localStorage.getItem(REFRESH_KEY),
  set:({accessToken,refreshToken})=>{if(accessToken)localStorage.setItem(ACCESS_KEY,accessToken);if(refreshToken)localStorage.setItem(REFRESH_KEY,refreshToken)},
  clear:()=>{localStorage.removeItem(ACCESS_KEY);localStorage.removeItem(REFRESH_KEY)}
}

async function parse(response){
  const text=await response.text()
  let body={}
  if(text){try{body=JSON.parse(text)}catch{body={message:text}}}
  if(!response.ok||body.success===false){throw new Error(body.message||`API error ${response.status}`)}
  return body.data
}


export function accessTokenNeedsRefresh(skewSeconds=30){
  const token=tokenStore.access();if(!token)return true
  try{let raw=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');while(raw.length%4)raw+='=';const payload=JSON.parse(atob(raw));return !payload.exp||payload.exp*1000<=Date.now()+skewSeconds*1000}catch{return true}
}
export async function refreshAccessToken(){
  const refreshToken=tokenStore.refresh()
  if(!refreshToken)return false
  try{
    const response=await fetch(`${API_BASE}/auth/reissue`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({refreshToken})})
    const data=await parse(response);tokenStore.set(data);return true
  }catch{tokenStore.clear();return false}
}

export async function request(path,{method='GET',body,headers={},auth=false,retry=true}={}){
  const token=tokenStore.access()
  const finalHeaders={Accept:'application/json',...headers}
  if(auth&&token)finalHeaders.Authorization=`Bearer ${token}`
  if(body!==undefined&&!(body instanceof FormData))finalHeaders['Content-Type']='application/json'
  let response
  try{
    response=await fetch(`${API_BASE}${path}`,{method,headers:finalHeaders,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)})
  }catch(error){
    throw new Error(`백엔드 서버에 연결할 수 없습니다. Spring Boot(8080) 실행 여부와 프론트 주소를 확인해 주세요. (${error.message})`)
  }
  if((response.status===401)&&auth&&retry&&await refreshAccessToken())return request(path,{method,body,headers,auth,retry:false})
  return parse(response)
}

export const getJson=(path,auth=false)=>request(path,{auth})
export const postJson=(path,body,auth=false)=>request(path,{method:'POST',body,auth})
export const putJson=(path,body,auth=false)=>request(path,{method:'PUT',body,auth})
export const patchJson=(path,body,auth=false)=>request(path,{method:'PATCH',body,auth})
export const deleteJson=(path,auth=false)=>request(path,{method:'DELETE',auth})
export const postForm=(path,form,auth=false)=>request(path,{method:'POST',body:form,auth})
