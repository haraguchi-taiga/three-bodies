import test from 'node:test';
import assert from 'node:assert/strict';

import { createRenderer } from '../src/render/renderer.js';

const createMockContext = () => ({
  beginPath: () => {},
  arc: () => {},
  fill: () => {},
  clearRect: () => {},
  rect: () => {},
  stroke: () => {},
});

test('renderer returns error when bodies are missing', () => {
  const ctx = createMockContext();
  const renderer = createRenderer({ ctx, width: 100, height: 100 });

  const result = renderer.renderBodies(null);

  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'RENDER_FAILED');
});
