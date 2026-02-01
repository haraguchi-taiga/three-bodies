const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const createSimulationController = ({
  store,
  engine,
  renderer,
  fixedDt = 0.016,
  maxFrameDt = 0.25,
} = {}) => {
  if (!store) {
    throw new Error('store is required');
  }

  let accumulator = 0;

  const start = (initialState) => {
    if (!initialState) {
      return { ok: false, error: { code: 'INVALID_INPUT', message: 'initial state required' } };
    }
    accumulator = 0;
    store.setState({
      ...initialState,
      isRunning: true,
      timeSeconds: 0,
    });
    return { ok: true };
  };

  const stop = () => {
    const current = store.getState();
    store.setState({
      ...current,
      isRunning: false,
    });
  };

  const reset = (initialState) => {
    if (!initialState) {
      return { ok: false, error: { code: 'INVALID_INPUT', message: 'initial state required' } };
    }
    accumulator = 0;
    store.setState(initialState);
    return { ok: true };
  };

  const advanceTime = (deltaSeconds) => {
    const current = store.getState();
    if (!current.isRunning) {
      return { ok: false, error: { code: 'NOT_RUNNING', message: 'simulation not running' } };
    }
    const nextTime = current.timeSeconds + deltaSeconds;
    store.setState({
      ...current,
      timeSeconds: nextTime,
    });
    return { ok: true };
  };

  const tick = (frameSeconds) => {
    const current = store.getState();
    if (!current.isRunning) {
      return { ok: false, error: { code: 'NOT_RUNNING', message: 'simulation not running' } };
    }

    const clamped = clamp(frameSeconds, 0, maxFrameDt);
    accumulator += clamped;

    while (accumulator >= fixedDt) {
      const stepState = store.getState();
      if (engine?.step) {
        const result = engine.step({ bodies: stepState.bodies, dtSeconds: fixedDt });
        if (result.ok) {
          store.setState({
            ...stepState,
            bodies: result.value.bodies,
          });
        }
      }

      advanceTime(fixedDt);
      accumulator -= fixedDt;
    }

    if (renderer?.render) {
      renderer.render({ bodies: store.getState().bodies, timeSeconds: store.getState().timeSeconds });
    }

    return { ok: true };
  };

  return {
    start,
    stop,
    reset,
    advanceTime,
    tick,
  };
};
