import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const readStyles = () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  assert.ok(match, 'inline style tag should exist');
  return match[1];
};

test('layout styles prevent horizontal overflow and keep inputs shrinkable', () => {
  const styles = readStyles();

  assert.match(styles, /#app\s*\{[^}]*width:\s*min\(100%/i);
  assert.match(styles, /#app\s*\{[^}]*margin:\s*0\s+auto/i);
  assert.match(styles, /\.row\s*\{[^}]*minmax\(0,\s*1fr\)/i);
  assert.match(styles, /\.row\s+input\s*\{[^}]*min-width:\s*0/i);
});
