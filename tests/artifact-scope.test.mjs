import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// constants.tsx contains data and TypeScript types, not JSX; test the actual registry without extra dependencies.
const source = readFileSync(new URL('../constants.tsx', import.meta.url), 'utf8');
const { ALL_PROJECTS, PROJECTS, DEFERRED_PROJECT_IDS, artifactPreviewHref } = await import(
  'data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64')
);
test('January release preserves all 18 records and features exactly the approved 15', () => {
  assert.equal(ALL_PROJECTS.length, 18);
  assert.equal(new Set(ALL_PROJECTS.map(p => p.id)).size, 18);
  assert.equal(PROJECTS.length, 15);
  assert.deepEqual([...DEFERRED_PROJECT_IDS].sort(), ['bias-scenario-lab', 'sunk-cost', 'values-compass']);
  assert.deepEqual(PROJECTS.map(p => p.id), ['heuristics-playground','cognitive-mapping-01','intuition-duel','judgment-calibrator','reasoning-coach','second-opinion','tradeoff-visualizer','decision-speed','base-rate-finder','centaur-composer','prospect-theory','signal-noise','experiencing-remembering','premortem-studio','bayesian-translator']);
});
test('all 15 card links stay on the QA origin and map to explicit local preview routes', () => {
  const routes = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).routes;
  for (const project of PROJECTS) {
    const href = artifactPreviewHref(project.link);
    assert.equal(href, new URL(project.link).pathname);
    assert.ok(href.startsWith('/') && !href.startsWith('//'));
    assert.ok(routes.some(route => route.dest === href + 'index.html' && route.check === true), href);
  }
  assert.equal(artifactPreviewHref('https://example.com/app'), 'https://example.com/app');
});
test('gallery uses the scoped registry and same-origin card links', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(app, /PROJECTS\.map\(/);
  assert.match(app, /href=\{artifactPreviewHref\(project\.link\)\}/);
});
