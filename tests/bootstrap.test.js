import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialState,
  createSimulationStateStore,
} from '../src/state/simulationState.js';
import { initApp } from '../src/app/bootstrap.js';

test('initApp resets the store to initial state', () => {
  const initial = createInitialState();
  const store = createSimulationStateStore(initial);

  store.setState({
    ...initial,
    timeSeconds: 5,
    isRunning: true,
  });

  const { store: appStore } = initApp({ store, initialState: initial });

  assert.deepEqual(appStore.getState(), initial);
  assert.deepEqual(store.getState(), initial);
});
