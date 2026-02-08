import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readFile = (path) => fs.readFileSync(path, 'utf8');

test('start button exposes disabled visual state when input invalid', () => {
  const styles = readFile('index.html');
  const mainSource = readFile('src/app/main.js');

  assert.match(mainSource, /classList\.toggle\(\s*['"]is-disabled['"],\s*!viewModel\.canStart\s*\)/);
  assert.match(styles, /\.actions\s+button\.is-disabled\s*\{/);
});
