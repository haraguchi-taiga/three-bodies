import {
  createInitialState,
  createSimulationStateStore,
} from '../state/simulationState.js';
import { createSimulationController } from '../controller/simulationController.js';
import {
  applyInputToState,
  applyValidationToViewModel,
  createControlActions,
} from '../ui/controlPanel.js';
import { validateInput } from '../validation/inputValidator.js';

const createDefaultViewModel = () => ({
  errors: [],
  canStart: true,
  infoMessage: null,
});

export const initApp = ({
  store,
  engine,
  renderer,
  initialState = createInitialState(),
} = {}) => {
  const targetStore = store ?? createSimulationStateStore(initialState);

  if (store) {
    if (typeof store.reset === 'function') {
      store.reset();
    } else if (typeof store.setState === 'function') {
      store.setState(initialState);
    }
  }

  const controller = createSimulationController({
    store: targetStore,
    engine,
    renderer,
  });

  const actions = createControlActions({
    onStart: () => controller.start(targetStore.getState()),
    onStop: () => controller.stop(),
    onReset: () => controller.reset(initialState),
  });

  const handleInput = (inputPayload, viewModel = createDefaultViewModel()) => {
    const validation = validateInput(inputPayload);
    const nextViewModel = applyValidationToViewModel(viewModel, validation);

    if (validation.ok) {
      applyInputToState(targetStore, validation.value);
    }

    return { viewModel: nextViewModel, validation };
  };

  return {
    store: targetStore,
    controller,
    actions,
    handleInput,
  };
};
