import {DecisionState} from '../types';
import {callAI} from './aiClient';
export const aiService={
 brainstormAlternatives(decision:Partial<DecisionState>){
  return callAI<{suggestions:string[];rationale:string}>('protocol.alternatives',{statement:decision.statement||'',objectives:decision.objectives||'',alternatives:(decision.alternatives||[]).map(a=>a.name)});
 },
 async generateScoringInsight(decision:DecisionState,_scores:Record<string,Record<string,number>>,rankings:any[]){
  const r=await callAI<{insight:string}>('protocol.scoring-insight',{statement:decision.statement,topChoice:rankings?.[0]?.name||'Top-ranked option'});return r.insight;
 },
 async brainstormRisks(decision:DecisionState,topChoice:{name:string}){
  const r=await callAI<{risks:any[]}>('protocol.risks',{statement:decision.statement,topChoice:topChoice.name});return r.risks;
 },
 async refineMemo(rawText:string){const r=await callAI<{refined:string}>('protocol.memo',{rawText});return r.refined;}
};
