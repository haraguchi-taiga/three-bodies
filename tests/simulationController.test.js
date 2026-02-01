import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';
import { createSimulationController } from '../src/controller/simulationController.js';

test('controller start sets running state and initializes time', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({ store });

  const result = controller.start(initial);

  assert.equal(result.ok, true);
  const state = store.getState();
  assert.equal(state.isRunning, true);
  assert.equal(state.timeSeconds, 0);
});

test('controller stop sets running state to false', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({ store });

  controller.start(initial);
  controller.stop();

  const state = store.getState();
  assert.equal(state.isRunning, false);
});

test('controller reset returns to initial state', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({ store });

  controller.start(initial);
  controller.advanceTime(1.5);
  controller.reset(initial);

  assert.deepEqual(store.getState(), initial);
});

test('controller advanceTime increments time when running', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const controller = createSimulationController({ store });

  controller.start(initial);
  controller.advanceTime(2.5);

  const state = store.getState();
  assert.equal(state.timeSeconds, 2.5);
});
