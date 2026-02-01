import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';
import { createSimulationController } from '../src/controller/simulationController.js';

const createStubEngine = () => ({
  step: ({ bodies }) => ({ ok: true, value: { bodies } }),
});

const createStubRenderer = () => ({
  render: () => ({ ok: true }),
});

test('controller accumulates time and advances by fixed dt', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({
    store,
    engine: createStubEngine(),
    renderer: createStubRenderer(),
    fixedDt: 0.1,
    maxFrameDt: 0.5,
  });

  controller.start(initial);
  controller.tick(0.35);

  const state = store.getState();
  assert.ok(Math.abs(state.timeSeconds - 0.3) < 1e-9);
});

test('controller clamps large frame dt', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({
    store,
    engine: createStubEngine(),
    renderer: createStubRenderer(),
    fixedDt: 0.1,
    maxFrameDt: 0.2,
  });

  controller.start(initial);
  controller.tick(1.0);

  const state = store.getState();
  assert.equal(state.timeSeconds, 0.2);
});
