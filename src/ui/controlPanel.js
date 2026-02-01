const clone = (value) => structuredClone(value);

export const createInputModelFromState = (state) => ({
  bodies: state.bodies.map((body) => ({
    id: body.id,
    mass: body.mass,
    position: { ...body.position },
    velocity: { ...body.velocity },
  })),
});

export const applyInputToState = (store, inputPayload) => {
  const current = store.getState();
  const next = {
    ...current,
    bodies: clone(inputPayload.bodies),
  };

  store.setState(next);
};

export const createControlActions = ({ onStart, onStop, onReset }) => ({
  start: () => {
    if (typeof onStart === 'function') {
      onStart();
    }
  },
  stop: () => {
    if (typeof onStop === 'function') {
      onStop();
    }
  },
  reset: () => {
    if (typeof onReset === 'function') {
      onReset();
    }
  },
});

export const applyValidationToViewModel = (viewModel, validationResult) => {
  if (validationResult.ok) {
    return {
      ...viewModel,
      errors: [],
      canStart: true,
      infoMessage: null,
    };
  }

  return {
    ...viewModel,
    errors: validationResult.error ?? [],
    canStart: false,
    infoMessage: null,
  };
};
