import test from 'node:test';
import assert from 'node:assert/strict';

import { computeAccelerations } from '../src/physics/gravity.js';

const bodies = () => [
  {
    id: 'A',
    mass: 1,
    position: { x: -1, y: 0 },
    velocity: { x: 0, y: 0 },
  },
  {
    id: 'B',
    mass: 1,
    position: { x: 1, y: 0 },
    velocity: { x: 0, y: 0 },
  },
  {
    id: 'C',
    mass: 1,
    position: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
  },
];

test('computeAccelerations returns one acceleration per body', () => {
  const result = computeAccelerations(bodies());
  assert.equal(result.length, 3);
  for (const accel of result) {
    assert.equal(typeof accel.x, 'number');
    assert.equal(typeof accel.y, 'number');
  }
});

test('computeAccelerations balances symmetry for mirrored bodies', () => {
  const result = computeAccelerations(bodies());
  const left = result[0];
  const right = result[1];

  assert.ok(Math.abs(left.x + right.x) < 1e-10);
  assert.ok(Math.abs(left.y + right.y) < 1e-10);
});
