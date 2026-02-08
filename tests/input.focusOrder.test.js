import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('inputs have focus styling and natural tab order', () => {
  const styles = readFile('index.html');
  const mainSource = readFile('src/app/main.js');

  assert.match(styles, /\.row\s+input:focus\s*\{[^}]*outline/i);
  assert.match(mainSource, /row\.append\(label,\s*mass,\s*x,\s*y,\s*vx,\s*vy\)/);
});
