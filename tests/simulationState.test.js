import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';

test('createInitialState returns a 3-body state with time and running flag', () => {
  const state = createInitialState();

  assert.equal(Array.isArray(state.bodies), true);
  assert.equal(state.bodies.length, 3);
  assert.equal(typeof state.timeSeconds, 'number');
  assert.equal(typeof state.isRunning, 'boolean');

  const ids = state.bodies.map((body) => body.id);
  assert.deepEqual(ids, ['A', 'B', 'C']);

  for (const body of state.bodies) {
    assert.equal(typeof body.mass, 'number');
    assert.equal(typeof body.position.x, 'number');
    assert.equal(typeof body.position.y, 'number');
    assert.equal(typeof body.velocity.x, 'number');
    assert.equal(typeof body.velocity.y, 'number');
  }
});

test('state store can update and reset to initial state', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);

  const updated = {
    ...initial,
    timeSeconds: 10,
    isRunning: true,
    bodies: initial.bodies.map((body, index) => ({
      ...body,
      mass: body.mass + index + 1,
    })),
  };

  store.setState(updated);
  assert.deepEqual(store.getState(), updated);

  store.reset();
  assert.deepEqual(store.getState(), initial);
});
