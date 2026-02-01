import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';
import { initApp } from '../src/app/bootstrap.js';

const payload = () => ({
  bodies: [
    { id: 'A', mass: 1, position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } },
    { id: 'B', mass: 1, position: { x: 1, y: 0 }, velocity: { x: 0, y: 0 } },
    { id: 'C', mass: 1, position: { x: 0, y: 1 }, velocity: { x: 0, y: 0 } },
  ],
});

test('flow: start -> stop -> reset', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const renderCalls = [];

  const engine = {
    step: ({ bodies }) => ({ ok: true, value: { bodies } }),
  };
  const renderer = {
    render: ({ bodies, timeSeconds }) => {
      renderCalls.push({ bodies, timeSeconds });
      return { ok: true };
    },
  };

  const { controller, actions, handleInput } = initApp({
    store,
    engine,
    renderer,
    initialState: initial,
  });

  const result = handleInput(payload());
  assert.equal(result.viewModel.canStart, true);

  actions.start();
  assert.equal(store.getState().isRunning, true);

  controller.tick(0.1);
  assert.equal(renderCalls.length, 1);

  actions.stop();
  assert.equal(store.getState().isRunning, false);

  actions.reset();
  assert.deepEqual(store.getState(), initial);
});
