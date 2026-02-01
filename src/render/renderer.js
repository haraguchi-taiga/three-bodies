const ensureContext = (ctx) => {
  if (!ctx) {
    throw new Error('Canvas context is required');
  }
};

const drawCircle = (ctx, x, y, radius) => {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
};

const drawTrail = (ctx, points) => {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
};

const massToRadius = (mass, baseRadius = 3, baseMass = 100) => {
  if (!Number.isFinite(mass) || mass <= 0) {
    return baseRadius;
  }
  return baseRadius * Math.sqrt(mass / baseMass);
};

export const createRenderer = ({ ctx, width, height, colorById = {} }) => {
  ensureContext(ctx);

  const renderArea = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.stroke();
  };

  const renderTrails = (trails) => {
    if (!trails) return { ok: true };
    ctx.lineWidth = 1;
    for (const [id, points] of Object.entries(trails)) {
      ctx.strokeStyle = colorById[id] ?? '#1b6dff';
      drawTrail(ctx, points);
    }
    return { ok: true };
  };

  const renderBodies = (bodies) => {
    if (!Array.isArray(bodies)) {
      return { ok: false, error: { code: 'RENDER_FAILED', message: 'bodies missing' } };
    }

    for (const body of bodies) {
      ctx.fillStyle = colorById[body.id] ?? '#1b6dff';
      const radius = massToRadius(body.mass);
      drawCircle(ctx, body.position.x, body.position.y, radius);
    }

    return { ok: true };
  };

  return { renderArea, renderTrails, renderBodies };
};
