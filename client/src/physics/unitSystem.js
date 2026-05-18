import Matter from 'matter-js';

/** Fixed simulation timestep (seconds) for Δv = a·Δt */
export const TIMESTEP = 1 / 60;

/** Default educational mass for new dynamic bodies */
export const DEFAULT_MASS = 4;

/** Unit labels — future SI mapping can wrap these helpers */
export const UNIT_LABELS = {
  mass: 'units',
  force: 'units',
  acceleration: 'units/s²',
  velocity: 'units/s',
};

export function round(value, decimals = 2) {
  const p = 10 ** decimals;
  return Math.round(value * p) / p;
}

export function getEducationalMass(body) {
  if (!body?.plugin?.educationalMass) return DEFAULT_MASS;
  return body.plugin.educationalMass;
}

export function initEducationalBody(body, mass = DEFAULT_MASS) {
  if (!body.plugin) body.plugin = {};
  body.plugin.educationalMass = mass;
  body.plugin.lastForce = { x: 0, y: 0, magnitude: 0 };
  body.plugin.lastAcceleration = { x: 0, y: 0, magnitude: 0 };

  if (!body.isStatic) {
    Matter.Body.setMass(body, mass);
  }
}

export function setEducationalMass(body, mass) {
  const m = Math.max(0.1, Number(mass));
  if (!body.plugin) body.plugin = {};
  body.plugin.educationalMass = m;
  if (!body.isStatic) {
    Matter.Body.setMass(body, m);
  }
  return m;
}

/**
 * a = F / m  (component-wise)
 */
export function computeAcceleration(forceX, forceY, mass) {
  const m = Math.max(0.1, mass);
  const ax = forceX / m;
  const ay = forceY / m;
  return {
    x: ax,
    y: ay,
    magnitude: Math.sqrt(ax * ax + ay * ay),
  };
}

/**
 * Force from outside: contact point → body center, scaled by magnitude.
 */
export function computeForceFromDirection(bodyPosition, contactPoint, magnitude) {
  const dx = bodyPosition.x - contactPoint.x;
  const dy = bodyPosition.y - contactPoint.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  if (length < 0.5) {
    return { x: 0, y: 0 };
  }

  const nx = dx / length;
  const ny = dy / length;
  const f = Math.max(0, Number(magnitude));

  return { x: nx * f, y: ny * f };
}

/**
 * Δv = a·Δt then Body.setVelocity
 */
export function updateVelocity(body, acceleration, dt = TIMESTEP) {
  const vx = body.velocity.x + acceleration.x * dt;
  const vy = body.velocity.y + acceleration.y * dt;
  Matter.Body.setVelocity(body, { x: vx, y: vy });
  return { x: vx, y: vy };
}

/**
 * Educational impulse: F → a = F/m → Δv = a·Δt
 * Does not use Body.applyForce.
 */
export function applyEducationalForce(body, contactPoint, forceMagnitude, dt = TIMESTEP) {
  if (!body || body.isStatic || body.label === 'boundary') return null;

  const mass = getEducationalMass(body);
  const force = computeForceFromDirection(body.position, contactPoint, forceMagnitude);

  if (force.x === 0 && force.y === 0) return null;

  const acceleration = computeAcceleration(force.x, force.y, mass);
  const velocity = updateVelocity(body, acceleration, dt);

  if (!body.plugin) body.plugin = {};
  body.plugin.lastForce = {
    x: force.x,
    y: force.y,
    magnitude: forceMagnitude,
  };
  body.plugin.lastAcceleration = {
    x: acceleration.x,
    y: acceleration.y,
    magnitude: acceleration.magnitude,
  };

  return {
    force: body.plugin.lastForce,
    acceleration: body.plugin.lastAcceleration,
    velocity,
    mass,
    arrow: {
      from: { x: contactPoint.x, y: contactPoint.y },
      to: { x: body.position.x, y: body.position.y },
      label: `${Math.round(forceMagnitude)} ${UNIT_LABELS.force}`,
    },
  };
}

export function getEducationalSnapshot(body) {
  if (!body) return null;

  const mass = getEducationalMass(body);
  const lastForce = body.plugin?.lastForce ?? { magnitude: 0 };
  const lastAccel = body.plugin?.lastAcceleration ?? { magnitude: 0 };
  const vx = body.velocity?.x ?? 0;
  const vy = body.velocity?.y ?? 0;
  const speed = Math.sqrt(vx * vx + vy * vy);

  return {
    mass: round(mass, 2),
    appliedForce: round(lastForce.magnitude ?? 0, 2),
    acceleration: round(lastAccel.magnitude ?? 0, 2),
    velocity: round(speed, 2),
    velocityComponents: { x: round(vx, 2), y: round(vy, 2) },
    lastForceX: round(lastForce.x ?? 0, 2),
    lastForceY: round(lastForce.y ?? 0, 2),
    lastAccelX: round(lastAccel.x ?? 0, 2),
    lastAccelY: round(lastAccel.y ?? 0, 2),
  };
}
