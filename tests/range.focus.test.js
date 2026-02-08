import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('range guidance highlights on input focus', () => {
  const mainSource = readFile('src/app/main.js');
  const styles = readFile('index.html');

  assert.match(mainSource, /range-guidance/);
  assert.match(mainSource, /addEventListener\(\s*['"]focus['"]/);
  assert.match(styles, /\.range-guidance\.is-active\s*\{/);
});
