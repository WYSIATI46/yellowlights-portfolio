import { callAI } from '../aiClient.ts';
import { validatePerspectives, validateSynthesis, synthesisPayload } from '../opinionModel.mjs';
export type Perspective = {lens:string; objection:string; question:string; falsification:string};
export type Synthesis = {refinedStance:string;vulnerabilities:string[]};
export async function generatePerspectives(stance: string, lenses: string[], fetcher?: typeof fetch): Promise<Perspective[]> {
  const result=await callAI<unknown>('second-opinion.perspectives',{stance:stance.trim(),lenses},fetcher);
  const checked=validatePerspectives(result,lenses);
  if(!checked) throw new Error('AI returned incomplete perspectives. Retry or use self-guided questions.');
  return checked;
}
export async function generateSynthesis(stance: string, perspectives: Perspective[], reflections: Record<string,string>, fetcher?: typeof fetch): Promise<Synthesis> {
  const result=await callAI<Synthesis>('second-opinion.synthesis',synthesisPayload(stance,perspectives,reflections),fetcher);
  if(!validateSynthesis(result)) throw new Error('AI returned an incomplete review. Retry or continue with your own decision record.');
  return result;
}
