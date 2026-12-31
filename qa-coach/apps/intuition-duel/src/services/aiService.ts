import {callAI} from '../aiClient';
export async function generateQuestionsForDomain(domainName:string) {
  const result=await callAI<{questions:unknown[]}>('intuition.scenarios',{domain:domainName});
  return result.questions;
}
