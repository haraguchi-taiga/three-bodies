import test from 'node:test';
import assert from 'node:assert/strict';

import { createControlActions } from '../src/ui/controlPanel.js';

test('createControlActions wires start/stop/reset callbacks', () => {
  const calls = [];
  const actions = createControlActions({
    onStart: () => calls.push('start'),
    onStop: () => calls.push('stop'),
    onReset: () => calls.push('reset'),
  });

  actions.start();
  actions.stop();
  actions.reset();

  assert.deepEqual(calls, ['start', 'stop', 'reset']);
});
