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

test('controller calls renderer with updated bodies', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);
  const calls = [];
  const renderer = {
    render: ({ bodies, timeSeconds }) => {
      calls.push({ bodies, timeSeconds });
      return { ok: true };
    },
  };

  const controller = createSimulationController({
    store,
    engine: createStubEngine(),
    renderer,
    fixedDt: 0.1,
    maxFrameDt: 0.2,
  });

  controller.start(initial);
  controller.tick(0.1);

  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].bodies, store.getState().bodies);
});
