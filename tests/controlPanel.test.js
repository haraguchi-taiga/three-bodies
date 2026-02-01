import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';
import {
  createInputModelFromState,
  applyInputToState,
} from '../src/ui/controlPanel.js';

test('createInputModelFromState returns 3 bodies with positions and masses', () => {
  const state = createInitialState();
  const inputModel = createInputModelFromState(state);

  assert.equal(Array.isArray(inputModel.bodies), true);
  assert.equal(inputModel.bodies.length, 3);

  const ids = inputModel.bodies.map((body) => body.id);
  assert.deepEqual(ids, ['A', 'B', 'C']);

  for (const body of inputModel.bodies) {
    assert.equal(typeof body.mass, 'number');
    assert.equal(typeof body.position.x, 'number');
    assert.equal(typeof body.position.y, 'number');
  }
});

test('applyInputToState updates store bodies from input payload', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);

  const payload = {
    bodies: initial.bodies.map((body, index) => ({
      ...body,
      mass: body.mass + index + 1,
      position: { x: index * 10, y: index * -5 },
      velocity: { x: 0, y: 0 },
    })),
  };

  applyInputToState(store, payload);

  const next = store.getState();
  assert.deepEqual(next.bodies, payload.bodies);
  assert.equal(next.timeSeconds, initial.timeSeconds);
  assert.equal(next.isRunning, initial.isRunning);
});
