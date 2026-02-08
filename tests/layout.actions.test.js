import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readStyles = () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  assert.ok(match, 'inline style tag should exist');
  return match[1];
};

test('actions row stays visible within viewport', () => {
  const styles = readStyles();

  assert.match(styles, /\.actions\s*\{[^}]*position:\s*sticky/i);
  assert.match(styles, /\.actions\s*\{[^}]*bottom:\s*0/i);
  assert.match(styles, /\.actions\s*\{[^}]*flex-wrap:\s*wrap/i);
});
