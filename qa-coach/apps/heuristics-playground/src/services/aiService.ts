import {callAI} from '../aiClient';
import type { GenericChoiceConfig } from '../types';
type Generated = {setupTitle:string;setupText:string;options:{label:string;explanation:string}[];resultTitle:string;mechanismTitle:string;mechanismText:string;countermeasureTitle:string;countermeasureText:string};
export async function generateNextQuestion(biasName:string,biasDescription:string):Promise<GenericChoiceConfig>{
  const data=await callAI<Generated>('heuristics.example',{biasName,biasDescription});
  if(!Array.isArray(data.options)||data.options.length<2||data.options.length>3||!data.options.every(o=>typeof o.label==='string'&&typeof o.explanation==='string')) throw new Error('AI returned an incomplete example.');
  return {...data,source:'ai-illustration',options:data.options.map((o,i)=>({id:String(i+1),label:o.label,researchPercentage:0})),resultText:(id:string)=>data.options[Number(id)-1]?.explanation||'Consider why you made your choice.'};
}
