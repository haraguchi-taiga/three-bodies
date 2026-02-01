import test from 'node:test';
import assert from 'node:assert/strict';

import { createRenderer } from '../src/render/renderer.js';

const createMockContext = () => {
  const calls = [];
  const ctx = {
    calls,
    clearRect: (...args) => calls.push(['clearRect', ...args]),
    beginPath: () => calls.push(['beginPath']),
    rect: (...args) => calls.push(['rect', ...args]),
    stroke: () => calls.push(['stroke']),
    set strokeStyle(value) {
      calls.push(['strokeStyle', value]);
    },
    set lineWidth(value) {
      calls.push(['lineWidth', value]);
    },
  };
  return ctx;
};

test('renderer draws simulation area bounds', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 800, height: 600 });

  renderer.renderArea();

  assert.ok(ctx.calls.some((call) => call[0] === 'rect'));
  assert.ok(ctx.calls.some((call) => call[0] === 'stroke'));
});

test('renderer clears canvas before drawing area', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 640, height: 480 });

  renderer.renderArea();

  const first = ctx.calls[0];
  assert.deepEqual(first, ['clearRect', 0, 0, 640, 480]);
});
