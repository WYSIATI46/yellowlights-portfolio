import test from 'node:test';
import assert from 'node:assert/strict';
import { illustrativeValue, plotPoint } from '../qa-coach/apps/prospect-theory/src/valueCurve.mjs';
import { isCandidate } from '../qa-coach/apps/signal-noise/src/triage.mjs';
test('full slider domain fits the chart and reference point is neutral', () => {
  for (let x=-160; x<=160; x++) {
    const point=plotPoint(x);
    assert.ok(point.x>=8 && point.x<=392 && point.y>=8 && point.y<=392);
  }
  assert.equal(illustrativeValue(0),0);
  assert.deepEqual(plotPoint(0),{x:200,y:200});
});
test('illustrative function has loss asymmetry and diminishing sensitivity', () => {
  assert.ok(Math.abs(illustrativeValue(-20))>illustrativeValue(20));
  assert.ok(illustrativeValue(20)>illustrativeValue(80)-illustrativeValue(60));
});
test('triage uses explicit ratings, does not confuse vividness with evidence', () => {
  for(const pv of [null,1,2,3]) for(const act of [null,1,2,3]) for(const bias of [1,2,3]) {
    assert.equal(isCandidate({predictiveValidity:pv,actionability:act,availabilityBias:bias}),pv>=2 && act>=2);
  }
});
