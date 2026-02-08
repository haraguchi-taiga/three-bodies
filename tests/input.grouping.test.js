import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('input UI exposes clear labels and grouping hooks', () => {
  const mainSource = readFile('src/app/main.js');
  const styles = readFile('index.html');

  assert.match(mainSource, /body-group/);
  assert.match(mainSource, /body-group-title/);
  assert.match(mainSource, /Mass/);
  assert.match(mainSource, /\bX\b/);
  assert.match(mainSource, /\bY\b/);
  assert.match(mainSource, /Vx/);
  assert.match(mainSource, /Vy/);

  assert.match(styles, /\.body-group\s*\{/);
  assert.match(styles, /\.body-group-title\s*\{/);
});
