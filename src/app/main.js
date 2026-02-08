import { initApp } from './bootstrap.js';
import { createInitialState } from '../state/simulationState.js';
import { createRenderer } from '../render/renderer.js';
import { stepSimulation } from '../physics/engine.js';

const canvas = document.getElementById('sim');
const controlsRoot = document.getElementById('controls');

const ctx = canvas.getContext('2d');
const colorById = { A: '#1b6dff', B: '#00a878', C: '#f29f05' };
const renderer = createRenderer({ ctx, width: canvas.width, height: canvas.height, colorById });

const engine = {
  step: (input) => stepSimulation(input),
};

const renderAdapter = {
  render: ({ bodies }) => {
    const state = store.getState();
    updateTrails(state);
    renderer.renderArea();
    renderer.renderTrails(trails);
    return renderer.renderBodies(bodies);
  },
};

const initialState = createInitialState();
const { store, controller, actions, handleInput } = initApp({
  engine,
  renderer: renderAdapter,
  initialState,
});

const errorBox = document.createElement('div');
errorBox.className = 'errors';
const statusBox = document.createElement('div');
statusBox.className = 'status';

const createBodyInputs = (body) => {
  const group = document.createElement('div');
  group.className = 'body-group';

  const title = document.createElement('div');
  title.className = 'body-group-title';
  title.textContent = `Body ${body.id}`;

  const row = document.createElement('div');
  row.className = 'row';

  const label = document.createElement('div');
  label.textContent = body.id;

  const mass = document.createElement('input');
  mass.type = 'number';
  mass.step = '10';
  mass.value = String(body.mass);
  mass.placeholder = 'Mass';

  const x = document.createElement('input');
  x.type = 'number';
  x.step = '10';
  x.value = String(body.position.x);
  x.placeholder = 'X';

  const y = document.createElement('input');
  y.type = 'number';
  y.step = '10';
  y.value = String(body.position.y);
  y.placeholder = 'Y';

  const vx = document.createElement('input');
  vx.type = 'number';
  vx.step = '1';
  vx.value = String(body.velocity.x);
  vx.placeholder = 'Vx';

  const vy = document.createElement('input');
  vy.type = 'number';
  vy.step = '1';
  vy.value = String(body.velocity.y);
  vy.placeholder = 'Vy';

  row.append(label, mass, x, y, vx, vy);

  group.append(title, row);

  return { group, row, mass, x, y, vx, vy };
};

const buildPayload = (inputs) => ({
  bodies: inputs.map((input, index) => ({
    id: ['A', 'B', 'C'][index],
    mass: Number(input.mass.value),
    position: {
      x: Number(input.x.value),
      y: Number(input.y.value),
    },
    velocity: {
      x: Number(input.vx.value),
      y: Number(input.vy.value),
    },
  })),
});

const clearErrorHighlights = () => {
  inputs.forEach((input) => {
    input.mass.classList.remove('input-error');
    input.x.classList.remove('input-error');
    input.y.classList.remove('input-error');
    input.vx.classList.remove('input-error');
    input.vy.classList.remove('input-error');
  });
};

const fieldToInput = (input, field) => {
  if (field === 'mass') return input.mass;
  if (field === 'position.x') return input.x;
  if (field === 'position.y') return input.y;
  if (field === 'velocity.x') return input.vx;
  if (field === 'velocity.y') return input.vy;
  return null;
};

const renderErrors = (errors) => {
  errorBox.textContent = '';
  errorBox.className = 'errors error-list';
  clearErrorHighlights();

  if (!errors || errors.length === 0) {
    return;
  }

  errorBox.textContent = errors.map((err) => `${err.field}: ${err.message}`).join(' / ');

  errors.forEach((err) => {
    const index = ['A', 'B', 'C'].indexOf(err.bodyId);
    if (index < 0) return;
    const input = inputs[index];
    const field = fieldToInput(input, err.field);
    if (field) field.classList.add('input-error');
  });
};

const TRAIL_SECONDS = 5;
const trails = { A: [], B: [], C: [] };
let suppressTrailUntil = 0;

const updateTrails = (state) => {
  if (state.timeSeconds < suppressTrailUntil) {
    return;
  }
  const cutoff = state.timeSeconds - TRAIL_SECONDS;
  state.bodies.forEach((body) => {
    const bucket = trails[body.id] ?? [];
    bucket.push({ t: state.timeSeconds, x: body.position.x, y: body.position.y });
    while (bucket.length > 0 && bucket[0].t < cutoff) {
      bucket.shift();
    }
    trails[body.id] = bucket;
  });
};

const resetTrails = () => {
  Object.keys(trails).forEach((key) => {
    trails[key] = [];
  });
};

const renderFrame = () => {
  const state = store.getState();
  updateTrails(state);
  renderer.renderArea();
  renderer.renderTrails(trails);
  renderer.renderBodies(state.bodies);
  updateStatus();
};

const inputs = store.getState().bodies.map(createBodyInputs);
const syncInputsFromState = () => {
  const state = store.getState();
  state.bodies.forEach((body, index) => {
    inputs[index].mass.value = String(body.mass);
    inputs[index].x.value = String(body.position.x.toFixed(2));
    inputs[index].y.value = String(body.position.y.toFixed(2));
    inputs[index].vx.value = String(body.velocity.x.toFixed(2));
    inputs[index].vy.value = String(body.velocity.y.toFixed(2));
  });
};
const inputsContainer = document.createElement('div');
const inputNote = document.createElement('div');
inputNote.className = 'note';
inputNote.textContent = 'Body A/B/C の入力は「質量 (mass)」「初期位置 (x, y)」「初速度 (vx, vy)」を変更します。';
const rangeGuidance = document.createElement('div');
rangeGuidance.className = 'range-guidance';
rangeGuidance.textContent = 'Recommended: Mass 50-300, Position -200 to 200, Velocity -3 to 3';
const setRangeGuidanceActive = (active) => {
  rangeGuidance.classList.toggle('is-active', active);
};
const headerRow = document.createElement('div');
headerRow.className = 'row';
const headerLabel = document.createElement('div');
headerLabel.textContent = 'Body';
const headerMass = document.createElement('div');
headerMass.textContent = 'Mass';
const headerX = document.createElement('div');
headerX.textContent = 'X';
const headerY = document.createElement('div');
headerY.textContent = 'Y';
const headerVx = document.createElement('div');
headerVx.textContent = 'Vx';
const headerVy = document.createElement('div');
headerVy.textContent = 'Vy';
headerRow.append(headerLabel, headerMass, headerX, headerY, headerVx, headerVy);
inputsContainer.append(inputNote);
inputsContainer.append(rangeGuidance);
inputsContainer.append(headerRow);
inputs.forEach((input) => inputsContainer.append(input.group));

const actionsRow = document.createElement('div');
actionsRow.className = 'actions';

const startButton = document.createElement('button');
startButton.textContent = 'Start';

const stopButton = document.createElement('button');
stopButton.textContent = 'Stop';

const resetButton = document.createElement('button');
resetButton.textContent = 'Reset';

actionsRow.append(startButton, stopButton, resetButton);

controlsRoot.append(inputsContainer, actionsRow, errorBox, statusBox);

const refreshFromInputs = () => {
  const { viewModel } = handleInput(buildPayload(inputs));
  startButton.disabled = !viewModel.canStart;
  startButton.classList.toggle('is-disabled', !viewModel.canStart);
  renderErrors(viewModel.errors);
  renderFrame();
};

inputs.forEach((input) => {
  const handler = () => refreshFromInputs();
  input.mass.addEventListener('input', handler);
  input.x.addEventListener('input', handler);
  input.y.addEventListener('input', handler);
  input.vx.addEventListener('input', handler);
  input.vy.addEventListener('input', handler);
  const handleFocus = () => setRangeGuidanceActive(true);
  const handleBlur = () => setRangeGuidanceActive(false);
  input.mass.addEventListener('focus', handleFocus);
  input.x.addEventListener('focus', handleFocus);
  input.y.addEventListener('focus', handleFocus);
  input.vx.addEventListener('focus', handleFocus);
  input.vy.addEventListener('focus', handleFocus);
  input.mass.addEventListener('blur', handleBlur);
  input.x.addEventListener('blur', handleBlur);
  input.y.addEventListener('blur', handleBlur);
  input.vx.addEventListener('blur', handleBlur);
  input.vy.addEventListener('blur', handleBlur);
});

startButton.addEventListener('click', () => actions.start());
stopButton.addEventListener('click', () => actions.stop());
resetButton.addEventListener('click', () => {
  actions.reset();
  resetTrails();
  syncInputsFromState();
  refreshFromInputs();
  renderFrame();
});

const updateStatus = () => {
  const state = store.getState();
  statusBox.innerHTML = '';
  const timeRow = document.createElement('div');
  timeRow.className = 'status-row';
  timeRow.textContent = `Time: ${state.timeSeconds.toFixed(2)} s`;
  statusBox.append(timeRow);
  state.bodies.forEach((body) => {
    const row = document.createElement('div');
    row.className = 'status-row';

    const dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.style.backgroundColor = colorById[body.id] ?? '#1b6dff';

    const label = document.createElement('span');
    label.textContent = `Body ${body.id}`;

    const coords = document.createElement('span');
    coords.className = 'status-coords';
    coords.textContent = `x=${body.position.x.toFixed(2)}, y=${body.position.y.toFixed(2)}`;

    row.append(dot, label, coords);
    statusBox.append(row);
  });
};

refreshFromInputs();
renderFrame();

let lastTime = performance.now();
const frame = (now) => {
  const deltaSeconds = (now - lastTime) / 1000;
  lastTime = now;
  controller.tick(deltaSeconds);
  updateStatus();
  requestAnimationFrame(frame);
};

requestAnimationFrame(frame);

let draggingId = null;
const dragRadius = 8;
const baseRadius = 3;
const baseMass = 100;
const massToRadius = (mass) => {
  if (!Number.isFinite(mass) || mass <= 0) {
    return baseRadius;
  }
  return baseRadius * Math.sqrt(mass / baseMass);
};

const getCanvasPoint = (event) => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
};

const findBodyAtPoint = (point) => {
  const state = store.getState();
  for (const body of state.bodies) {
    const dx = body.position.x - point.x;
    const dy = body.position.y - point.y;
    const radius = massToRadius(body.mass);
    if (Math.hypot(dx, dy) <= Math.max(dragRadius, radius)) {
      return body.id;
    }
  }
  return null;
};

canvas.addEventListener('mousedown', (event) => {
  const point = getCanvasPoint(event);
  draggingId = findBodyAtPoint(point);
  if (draggingId) {
    suppressTrailUntil = store.getState().timeSeconds + 0.2;
  }
});

window.addEventListener('mousemove', (event) => {
  if (!draggingId) return;
  suppressTrailUntil = store.getState().timeSeconds + 0.2;
  const point = getCanvasPoint(event);
  const state = store.getState();
  const nextBodies = state.bodies.map((body) => {
    if (body.id !== draggingId) return body;
    return {
      ...body,
      position: { x: point.x, y: point.y },
    };
  });
  store.setState({ ...state, bodies: nextBodies });
  syncInputsFromState();
  renderFrame();
});

window.addEventListener('mouseup', () => {
  if (!draggingId) return;
  draggingId = null;
  suppressTrailUntil = store.getState().timeSeconds + 0.2;
  refreshFromInputs();
});
