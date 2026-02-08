import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('error UI provides field-level highlight hooks', () => {
  const styles = readFile('index.html');
  const mainSource = readFile('src/app/main.js');

  assert.match(styles, /\.input-error\s*\{/);
  assert.match(styles, /\.error-list\s*\{/);
  assert.match(mainSource, /input-error/);
  assert.match(mainSource, /error-list/);
});
