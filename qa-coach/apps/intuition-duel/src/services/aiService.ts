import {callAI} from '../aiClient';
export async function generateQuestionsForDomain(domainName:string,kind:'real'|'fictional'='real',signal?:AbortSignal) {
  const result=await callAI<{questions:unknown[]}>(kind==='real'?'intuition.forecasts':'intuition.scenarios',{domain:domainName},signal);
  return result.questions;
}
