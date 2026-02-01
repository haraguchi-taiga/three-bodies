import test from 'node:test';
import assert from 'node:assert/strict';

import { applyValidationToViewModel } from '../src/ui/controlPanel.js';

const emptyViewModel = () => ({
  errors: [],
  canStart: true,
  infoMessage: null,
});

test('applyValidationToViewModel disables start and exposes errors', () => {
  const viewModel = emptyViewModel();
  const validation = {
    ok: false,
    error: [
      { field: 'bodies[0].mass', message: 'mass must be positive' },
    ],
  };

  const next = applyValidationToViewModel(viewModel, validation);

  assert.equal(next.canStart, false);
  assert.equal(next.errors.length, 1);
});

test('applyValidationToViewModel clears errors when validation passes', () => {
  const viewModel = {
    errors: [{ field: 'bodies[0].mass', message: 'bad' }],
    canStart: false,
    infoMessage: null,
  };

  const next = applyValidationToViewModel(viewModel, { ok: true, value: {} });

  assert.equal(next.canStart, true);
  assert.deepEqual(next.errors, []);
});
