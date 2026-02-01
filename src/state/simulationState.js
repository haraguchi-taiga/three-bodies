const BODY_IDS = ['A', 'B', 'C'];

const INITIAL_POSITIONS = {
  A: { x: 320, y: 200 },
  B: { x: 480, y: 200 },
  C: { x: 400, y: 320 },
};

const createBody = (id) => ({
  id,
  mass: 100,
  position: { ...INITIAL_POSITIONS[id] },
  velocity: { x: 0, y: 0 },
});

export const createInitialState = () => ({
  bodies: BODY_IDS.map((id) => createBody(id)),
  timeSeconds: 0,
  isRunning: false,
});

export const createSimulationStateStore = (initialState = createInitialState()) => {
  let state = structuredClone(initialState);

  const getState = () => structuredClone(state);

  const setState = (nextState) => {
    state = structuredClone(nextState);
  };

  const reset = () => {
    state = structuredClone(initialState);
  };

  return {
    getState,
    setState,
    reset,
  };
};
