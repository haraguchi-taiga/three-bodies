import test from 'node:test';
import assert from 'node:assert/strict';

import { validateInput } from '../src/validation/inputValidator.js';

const basePayload = () => ({
  bodies: [
    { id: 'A', mass: 1, position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } },
    { id: 'B', mass: 1, position: { x: 1, y: 0 }, velocity: { x: 0, y: 0 } },
    { id: 'C', mass: 1, position: { x: 0, y: 1 }, velocity: { x: 0, y: 0 } },
  ],
});

test('validateInput returns ok for valid 2D payload', () => {
  const result = validateInput(basePayload());
  assert.equal(result.ok, true);
});

test('validateInput rejects missing bodies', () => {
  const result = validateInput({ bodies: [] });
  assert.equal(result.ok, false);
  assert.ok(result.error.some((err) => err.field === 'bodies'));
});

test('validateInput rejects non-positive mass', () => {
  const payload = basePayload();
  payload.bodies[1].mass = 0;

  const result = validateInput(payload);
  assert.equal(result.ok, false);
  assert.ok(result.error.some((err) => err.field === 'bodies[1].mass'));
});

test('validateInput rejects non-number position values', () => {
  const payload = basePayload();
  payload.bodies[0].position.x = 'x';

  const result = validateInput(payload);
  assert.equal(result.ok, false);
  assert.ok(result.error.some((err) => err.field === 'bodies[0].position.x'));
});
