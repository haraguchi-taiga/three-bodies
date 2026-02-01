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
    arc: (...args) => calls.push(['arc', ...args]),
    fill: () => calls.push(['fill']),
    set strokeStyle(value) {
      calls.push(['strokeStyle', value]);
    },
    set lineWidth(value) {
      calls.push(['lineWidth', value]);
    },
    set fillStyle(value) {
      calls.push(['fillStyle', value]);
    },
  };
  return ctx;
};

const bodies = () => [
  { id: 'A', mass: 1, position: { x: 10, y: 20 }, velocity: { x: 0, y: 0 } },
  { id: 'B', mass: 1, position: { x: 30, y: 40 }, velocity: { x: 0, y: 0 } },
  { id: 'C', mass: 1, position: { x: 50, y: 60 }, velocity: { x: 0, y: 0 } },
];

test('renderer draws area and bodies', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 100, height: 100 });

  renderer.renderArea();
  renderer.renderBodies(bodies());

  const arcs = ctx.calls.filter((call) => call[0] === 'arc');
  const rects = ctx.calls.filter((call) => call[0] === 'rect');

  assert.equal(rects.length, 1);
  assert.equal(arcs.length, 3);
});

test('renderer reports error when bodies are missing', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 100, height: 100 });

  const result = renderer.renderBodies(null);

  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'RENDER_FAILED');
});
