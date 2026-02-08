import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('layout and input flow hooks exist for UI integration', () => {
  const mainSource = readFile('src/app/main.js');
  const styles = readFile('index.html');

  assert.match(styles, /#app\s*\{[^}]*width:\s*min\(100%/i);
  assert.match(styles, /\.actions\s*\{[^}]*position:\s*sticky/i);
  assert.match(styles, /\.row\s+input:focus\s*\{/i);
  assert.match(styles, /\.input-error\s*\{/i);
  assert.match(styles, /\.actions\s+button\.is-disabled\s*\{/i);
  assert.match(styles, /\.range-guidance\.is-active\s*\{/i);

  assert.match(mainSource, /error-list/);
  assert.match(mainSource, /input-error/);
  assert.match(mainSource, /is-disabled/);
  assert.match(mainSource, /range-guidance/);
  assert.match(mainSource, /addEventListener\(\s*['"]focus['"]/);
});
