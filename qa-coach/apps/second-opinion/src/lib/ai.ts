import { callAI } from '../aiClient';
type Perspective = {lens:string; objection:string; question:string; falsification:string};
export async function generatePerspectives(stance: string, lenses: string[]): Promise<Perspective[]> {
  const result=await callAI<{perspectives:Perspective[]}>('second-opinion.perspectives',{stance,lenses});
  if (!Array.isArray(result.perspectives)||result.perspectives.length!==lenses.length||!result.perspectives.every(p=>lenses.includes(p.lens)&&[p.objection,p.question,p.falsification].every(x=>typeof x==='string'&&x.trim()))) throw new Error('Incomplete perspectives');
  return result.perspectives;
}
export async function generateSynthesis(stance: string, perspectives: (Perspective&{userResponse:string})[]) {
  const result=await callAI<{refinedStance:string;vulnerabilities:string[]}>('second-opinion.synthesis',{stance,perspectives:perspectives.map(({lens,objection,question,falsification,userResponse})=>({lens,objection,question,falsification,userResponse}))});
  if (typeof result.refinedStance!=='string'||!Array.isArray(result.vulnerabilities)||!result.vulnerabilities.every(v=>typeof v==='string')) throw new Error('Incomplete decision memo');
  return result;
}
