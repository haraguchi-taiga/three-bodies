const isNumber = (value) => Number.isFinite(value);

const error = (field, message) => ({ field, message });

export const validateInput = (payload) => {
  const errors = [];

  if (!payload || !Array.isArray(payload.bodies) || payload.bodies.length !== 3) {
    return { ok: false, error: [error('bodies', 'three bodies required')] };
  }

  payload.bodies.forEach((body, index) => {
    const prefix = `bodies[${index}]`;

    if (!isNumber(body?.mass) || body.mass <= 0) {
      errors.push(error(`${prefix}.mass`, 'mass must be positive'));
    }

    if (!isNumber(body?.position?.x)) {
      errors.push(error(`${prefix}.position.x`, 'position.x must be number'));
    }

    if (!isNumber(body?.position?.y)) {
      errors.push(error(`${prefix}.position.y`, 'position.y must be number'));
    }

    if (!isNumber(body?.velocity?.x)) {
      errors.push(error(`${prefix}.velocity.x`, 'velocity.x must be number'));
    }

    if (!isNumber(body?.velocity?.y)) {
      errors.push(error(`${prefix}.velocity.y`, 'velocity.y must be number'));
    }
  });

  if (errors.length > 0) {
    return { ok: false, error: errors };
  }

  return { ok: true, value: payload };
};
