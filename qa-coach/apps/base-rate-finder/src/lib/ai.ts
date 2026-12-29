import {callAI} from '../aiClient.ts';
export interface ReferenceClass {title:string;description:string}
export async function generateReferenceClasses(plan:string, fetcher = globalThis.fetch):Promise<ReferenceClass[]> {
  const result=await callAI<{classes:ReferenceClass[]}>('base-rate.reference-classes',{plan},fetcher);
  const classes=result?.classes;
  if(!Array.isArray(classes)||classes.length!==3||!classes.every(c=>
    c && typeof c==='object' && Object.keys(c).length===2 && typeof c.title==='string' && c.title.trim() && c.title.length<=160 && typeof c.description==='string' && c.description.trim() && c.description.length<=700
  )||new Set(classes.map(c=>c.title.trim().toLowerCase())).size!==3) throw new Error('AI returned incomplete reference classes. Retry or define your own.');
  return classes.map(c=>({title:c.title.trim(),description:c.description.trim()}));
}
