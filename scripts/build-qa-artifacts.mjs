// QA only: build pinned source copies with the existing locked QA dependency set.
// This branch must never be merged into production.
import {execFileSync} from 'node:child_process';
import {cp,mkdir} from 'node:fs/promises';
const names=["premortem-studio","decision-speed","experiencing-remembering","tradeoff-visualizer","second-opinion","bias-scenario-lab","heuristics-playground","base-rate-finder","periodic-table","intuition-duel","bayesian-translator","judgment-calibrator","decision-to-dashboard-fit-checker","human-ai-decision-rights-mapper","centaur-composer","prospect-theory","signal-noise"];
for(const n of names){
  if(n==='judgment-calibrator') {
    execFileSync('npm',['ci','--prefix','qa-coach/apps/'+n],{stdio:'inherit'});
    execFileSync('npm',['run','build','--prefix','qa-coach/apps/'+n],{stdio:'inherit'});
  } else execFileSync('npm',['run','build','--prefix','qa-coach','--','apps/'+n,'--config','apps/'+n+'/vite.config.ts'],{stdio:'inherit'});
  await mkdir('dist/'+n,{recursive:true});
  await cp('qa-coach/apps/'+n+'/dist','dist/'+n,{recursive:true});
}

