import test from 'node:test';
import assert from 'node:assert/strict';

import { stepSimulation } from '../src/physics/engine.js';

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
    position: { x: 0, y: 1 },
    velocity: { x: 0, y: 0 },
  },
];

test('stepSimulation returns new body positions for fixed dt', () => {
  const input = { bodies: bodies(), dtSeconds: 0.1 };

  const result = stepSimulation(input);

  assert.equal(result.ok, true);
  assert.equal(result.value.bodies.length, 3);
  assert.notDeepEqual(result.value.bodies, input.bodies);
});

test('stepSimulation is deterministic for identical input', () => {
  const input = { bodies: bodies(), dtSeconds: 0.05 };

  const resultA = stepSimulation(input);
  const resultB = stepSimulation(input);

  assert.equal(resultA.ok, true);
  assert.equal(resultB.ok, true);
  assert.deepEqual(resultA.value, resultB.value);
});
