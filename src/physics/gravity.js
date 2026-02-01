const G = 2000;
const SOFTENING = 25; // px

const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
const scale = (v, s) => ({ x: v.x * s, y: v.y * s });

export const computeAccelerations = (bodies) => {
  const accelerations = bodies.map(() => ({ x: 0, y: 0 }));

  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = 0; j < bodies.length; j += 1) {
      if (i === j) continue;

      const delta = subtract(bodies[j].position, bodies[i].position);
      const distanceSq = delta.x * delta.x + delta.y * delta.y + SOFTENING * SOFTENING;
      const distance = Math.sqrt(distanceSq);
      const accelMagnitude = (G * bodies[j].mass) / distanceSq;
      const direction = scale(delta, 1 / distance);
      accelerations[i] = add(accelerations[i], scale(direction, accelMagnitude));
    }
  }

  return accelerations;
};
