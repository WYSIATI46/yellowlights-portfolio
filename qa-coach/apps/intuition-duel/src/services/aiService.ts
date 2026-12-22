import {callAI} from '../aiClient';
export async function generateQuestionsForDomain(domainName: string) {
 const r=await callAI<{questions:any[]}>('intuition.scenarios',{domain:domainName});
 return r.questions.map((q,i)=>({...q,id:`custom-${Date.now()}-${i}`,domain:domainName}));
}
