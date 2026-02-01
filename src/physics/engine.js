import { computeAccelerations } from './gravity.js';

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const scale = (v, s) => ({ x: v.x * s, y: v.y * s });

export const stepSimulation = ({ bodies, dtSeconds }) => {
  if (!Array.isArray(bodies) || bodies.length !== 3) {
    return { ok: false, error: { code: 'INVALID_INPUT', message: 'three bodies required' } };
  }
  if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) {
    return { ok: false, error: { code: 'INVALID_INPUT', message: 'dt must be positive' } };
  }

  const accel0 = computeAccelerations(bodies);

  const updated = bodies.map((body, index) => {
    const a = accel0[index];
    const vHalf = add(body.velocity, scale(a, 0.5 * dtSeconds));
    const newPos = add(body.position, scale(vHalf, dtSeconds));

    return {
      ...body,
      position: newPos,
      velocity: vHalf,
    };
  });

  const accel1 = computeAccelerations(updated);

  const finalBodies = updated.map((body, index) => {
    const vFinal = add(body.velocity, scale(accel1[index], 0.5 * dtSeconds));

    return {
      ...body,
      velocity: vFinal,
    };
  });

  return { ok: true, value: { bodies: finalBodies } };
};
