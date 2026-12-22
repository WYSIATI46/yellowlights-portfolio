import {callAI} from '../aiClient';
export interface ReferenceClass {title:string;description:string}
export async function generateReferenceClasses(plan:string):Promise<ReferenceClass[]> {
 const result=await callAI<{classes:ReferenceClass[]}>('base-rate.reference-classes',{plan});
 if(!Array.isArray(result.classes)||result.classes.length!==3||!result.classes.every(c=>typeof c.title==='string'&&typeof c.description==='string')) throw new Error('AI returned incomplete reference classes.');
 return result.classes;
}
