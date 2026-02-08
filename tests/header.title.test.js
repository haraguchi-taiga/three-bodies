import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('page shows three-body simulator title', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /3体問題シミュレータ/);
  assert.match(html, /class="app-title"/);
});
