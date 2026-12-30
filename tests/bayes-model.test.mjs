import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseRate,parseRates,calculateBayes,normalizeExtraction,makeRecord} from '../qa-coach/apps/bayesian-translator/src/bayesModel.mjs';
const close=(actual,expected,tolerance=1e-9)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} differs from ${expected}`);
test('valid rate parsing preserves zero, 100 and precision; invalid is not a zero',()=>{
 for(const [raw,want] of [['0',0],['100',100],['0.001',.001],['.01',.01],['',null],[' ',null],[null,null],['-1',null],['101',null],['99%',null],['Infinity',null],['NaN',null],['0x10',null]])assert.equal(parseRate(raw),want);
 assert.equal(parseRates({prior:'',sensitivity:'90',fpr:'10'}),null);
 assert.deepEqual(parseRates({prior:'0',sensitivity:'100',fpr:'0'}),{prior:0,sensitivity:100,fpr:0});
});
test('fictional delivery case and both observation outcomes',()=>{
 const rates={prior:5,sensitivity:80,fpr:10};
 const a=calculateBayes(rates),b=calculateBayes(rates,'absent');
 close(a.posteriorPct,100*40/135);close(a.likelihoodRatio,8);close(a.matchedH,40);close(a.matchedNotH,95);close(a.marginalPct,13.5);
 close(b.posteriorPct,100*10/865);close(b.likelihoodRatio,20/90);close(b.matchedH,10);close(b.matchedNotH,855);
});
test('classic illustrative tests and rare example',()=>{
 close(calculateBayes({prior:1,sensitivity:90,fpr:9}).posteriorPct,100*9/98.1);
 close(calculateBayes({prior:2,sensitivity:85,fpr:2}).posteriorPct,100*17/36.6);
 close(calculateBayes({prior:.001,sensitivity:99.9,fpr:.01}).posteriorPct,100*.00999/(.00999+.099999));
});
test('equal evidence rates are neutral, inverse signals reverse the direction',()=>{
 close(calculateBayes({prior:32,sensitivity:60,fpr:60}).posteriorPct,32);
 assert.ok(calculateBayes({prior:32,sensitivity:20,fpr:90}).posteriorPct<32);
 assert.ok(calculateBayes({prior:32,sensitivity:20,fpr:90},'absent').posteriorPct>32);
});
test('undefined conditioning and certain outcomes remain distinct',()=>{
 for(const [rates,observed,expected] of [
  [{prior:50,sensitivity:0,fpr:0},'present',null],
  [{prior:50,sensitivity:100,fpr:100},'absent',null],
  [{prior:0,sensitivity:100,fpr:0},'present',null],
  [{prior:100,sensitivity:0,fpr:100},'present',null],
  [{prior:0,sensitivity:100,fpr:1},'present',0],
  [{prior:100,sensitivity:1,fpr:100},'present',100],
  [{prior:50,sensitivity:100,fpr:0},'present',100],
  [{prior:50,sensitivity:100,fpr:0},'absent',0],
 ])assert.equal(calculateBayes(rates,observed).posteriorPct,expected);
 assert.throws(()=>calculateBayes({prior:101,sensitivity:20,fpr:10}),RangeError);
});
test('sweep rates: partition, posterior, observed complement and odds identity',()=>{
 for(const p of [0,.001,1,32,99.999,100])for(const s of [0,.01,20,90,100])for(const f of [0,.01,20,90,100]){
  const rates={prior:p,sensitivity:s,fpr:f};
  const a=calculateBayes(rates),b=calculateBayes(rates,'absent');
  close(a.marginalPct+b.marginalPct,100);
  close(a.matchedTotal+b.matchedTotal,1000);
  close(a.matchedH+b.matchedH,1000*p/100);
  for(const r of [a,b]){
   if(r.posteriorPct!==null){assert.ok(r.posteriorPct>=0&&r.posteriorPct<=100);close(r.posteriorPct,100*r.matchedH/r.matchedTotal);}
   else assert.equal(r.matchedTotal,0);
   if(p>0&&p<100&&r.likelihoodRatio!==null&&Number.isFinite(r.likelihoodRatio)&&r.posteriorPct>0&&r.posteriorPct<99.999)
    close(r.posteriorPct/(100-r.posteriorPct),p/(100-p)*r.likelihoodRatio,1e-6);
  }
 }
});
test('extraction review preserves missing and zero and rejects malformed values',()=>{
 assert.deepEqual(normalizeExtraction({baseRate:0,sensitivity:null,falsePositiveRate:0.01}),{prior:'0',sensitivity:'',fpr:'0.01'});
 for(const data of [null,[],{}, {baseRate:'1',sensitivity:20,falsePositiveRate:2},{baseRate:-1,sensitivity:20,falsePositiveRate:2}])assert.throws(()=>normalizeExtraction(data));
});
test('versioned record is serializable, including undefined and infinite states',()=>{
 const rates={prior:50,sensitivity:90,fpr:0},result=calculateBayes(rates);
 const record=makeRecord({hypothesis:' H ',evidence:' E ',sourceNote:' illustrative ',source:'example',rates,observed:'present',guess:60,originalGuessContext:{rates,observed:'present'}},result);
 assert.equal(record.kind,'bayesian-update');assert.equal(record.posteriorPct,100);assert.equal(record.likelihoodRatioStatus,'infinite');assert.equal(record.likelihoodRatio,null);assert.equal(record.hypothesis,'H');
 assert.deepEqual(JSON.parse(JSON.stringify(record)),record);
 const impossible={prior:50,sensitivity:0,fpr:0};
 assert.equal(makeRecord({hypothesis:'H',evidence:'E',sourceNote:'',source:'manual',rates:impossible,observed:'present',guess:null,originalGuessContext:null},calculateBayes(impossible)).posteriorPct,null);
});
