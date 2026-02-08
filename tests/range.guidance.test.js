import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('range guidance text and styling are present', () => {
  const mainSource = readFile('src/app/main.js');
  const styles = readFile('index.html');

  assert.match(mainSource, /range-guidance/);
  assert.match(mainSource, /Recommended/);
  assert.match(styles, /\.range-guidance\s*\{/);
});
