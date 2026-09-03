import { getJson, postJson } from './http'
export const surveyApi={
  submit:(id,answers)=>postJson(`/surveys/${id}/responses`,{answers},true),
  mine:()=>getJson('/surveys/responses/mine',true),
  adminResults:id=>getJson(`/admin/surveys/${id}/results-data`,true),
}
