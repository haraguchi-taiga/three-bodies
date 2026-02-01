import test from 'node:test';
import assert from 'node:assert/strict';

import { createRenderer } from '../src/render/renderer.js';

const createMockContext = () => {
  const calls = [];
  const ctx = {
    calls,
    beginPath: () => calls.push(['beginPath']),
    arc: (...args) => calls.push(['arc', ...args]),
    fill: () => calls.push(['fill']),
    set fillStyle(value) {
      calls.push(['fillStyle', value]);
    },
  };
  return ctx;
};

const bodies = () => [
  { id: 'A', mass: 1, position: { x: 10, y: 20 }, velocity: { x: 0, y: 0 } },
  { id: 'B', mass: 2, position: { x: 30, y: 40 }, velocity: { x: 0, y: 0 } },
  { id: 'C', mass: 3, position: { x: 50, y: 60 }, velocity: { x: 0, y: 0 } },
];

test('renderer draws each body as a circle', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 100, height: 100 });

  renderer.renderBodies(bodies());

  const arcs = ctx.calls.filter((call) => call[0] === 'arc');
  assert.equal(arcs.length, 3);
});
