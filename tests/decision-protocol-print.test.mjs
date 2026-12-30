import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../components/DecisionLab.tsx', import.meta.url), 'utf8');
const printCss = readFileSync(new URL('../components/decisionProtocolPrint.css', import.meta.url), 'utf8');

test('memo print preview reuses actual on-screen memo markup and styles', () => {
  assert.match(source, /import protocolStyles from '\.\/decisionProtocol\.css\?raw'/);
  assert.match(source, /protocolStyles\+'\\n'\+printStyles/);
  assert.match(source, /doc\.importNode\(memoRef\.current,true\)/);
  assert.match(source, /dp-shell dp-print-shell/);
});
test('print rules retain graphic colors and hide export controls', () => {
  assert.match(printCss, /@media print/);
  assert.match(printCss, /print-color-adjust: exact/);
  assert.match(printCss, /\.dp-print-toolbar\s*\{\s*display: none/);
  assert.match(printCss, /\.dp-memo-ratings,[\s\S]*?break-inside: avoid/);
  assert.match(printCss, /counter\(page\)/);
});
