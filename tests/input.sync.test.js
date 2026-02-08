import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('reset flow reuses state-to-input sync helper', () => {
  const mainSource = readFile('src/app/main.js');
  const handlerMatch = mainSource.match(/resetButton\.addEventListener\([\s\S]*?\n\}\);\n/);

  assert.match(mainSource, /const syncInputsFromState/);
  assert.ok(handlerMatch, 'reset handler should exist');
  assert.match(handlerMatch[0], /syncInputsFromState\(\)/);
});
