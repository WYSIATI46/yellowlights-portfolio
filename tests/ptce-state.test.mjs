import test from 'node:test';
import assert from 'node:assert/strict';
import {formulaSymbols,resultMatchesSelection,parseNotebook} from '../qa-coach/apps/periodic-table/ptce-state.mjs';
const known=['La','Sc','Cb','Sp','Ig'];
test('results match only the exact current selection, order-independent',()=>{
 const result={formula:'La + Sc'};
 assert.equal(resultMatchesSelection(result,['Sc','La'],known),true);
 assert.equal(resultMatchesSelection(result,['La'],known),false);
 assert.equal(resultMatchesSelection(result,[],known),false);
 assert.equal(resultMatchesSelection(result,['La','Sc','Cb'],known),false);
});
test('notebook restores only valid two to four unique known symbols',()=>{
 assert.deepEqual(formulaSymbols('La + Sc',known),['La','Sc']);
 for(const input of ['La','La + La','La + ZZ','La + Sc + Cb + Sp + Ig',null]) assert.equal(formulaSymbols(input,known),null);
});
test('legacy notebook entries retain content and ignore retired stability field in UI',()=>{
 const entry={name:'Loop',formula:'Sc + La',description:'A',useCase:'B',type:'Compound',id:'1',stability:88};
 assert.deepEqual(parseNotebook(JSON.stringify([entry])),[entry]);
 assert.deepEqual(parseNotebook(null),[]);
 for(const raw of ['{}','[null]','malformed','[{"name":"missing"}]']) assert.throws(()=>parseNotebook(raw));
});
