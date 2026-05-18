import { TIMESTEP, getEducationalMass } from './unitSystem.js';

export const ANALYTICS_DT = TIMESTEP;
export const MAX_HISTORY_FRAMES = 600;
export const CHART_UPDATE_MS = 1000 / 12;

export function velocityMagnitude(vx, vy) {
  return Math.sqrt(vx * vx + vy * vy);
}

export function kineticEnergy(mass, vx, vy) {
  return 0.5 * mass * (vx * vx + vy * vy);
}

export function momentum(mass, vx, vy) {
  return mass * velocityMagnitude(vx, vy);
}

/**
 * a = (v_current − v_previous) / dt
 */
export function accelerationFromVelocityDelta(vx, vy, prevVx, prevVy, dt = ANALYTICS_DT) {
  const ax = (vx - prevVx) / dt;
  const ay = (vy - prevVy) / dt;
  return {
    x: ax,
    y: ay,
    magnitude: velocityMagnitude(ax, ay),
  };
}

export function getBodyAnalyticsStore(body) {
  if (!body.plugin) body.plugin = {};
  if (!body.plugin.analyticsStore) {
    body.plugin.analyticsStore = {
      history: [],
      prevVelocity: null,
      frameCount: 0,
      startTime: performance.now(),
    };
  }
  return body.plugin.analyticsStore;
}

export function buildAnalyticsFrame(body, prevVelocity, frameIndex) {
  const mass = getEducationalMass(body);
  const vx = body.velocity.x;
  const vy = body.velocity.y;
  const vMag = velocityMagnitude(vx, vy);

  const prevVx = prevVelocity?.x ?? vx;
  const prevVy = prevVelocity?.y ?? vy;
  const accel = accelerationFromVelocityDelta(vx, vy, prevVx, prevVy);

  const lastForce = body.plugin?.lastForce ?? { x: 0, y: 0, magnitude: 0 };
  const fx = lastForce.x ?? 0;
  const fy = lastForce.y ?? 0;
  const forceMag = lastForce.magnitude ?? velocityMagnitude(fx, fy);

  const energy = kineticEnergy(mass, vx, vy);
  const mom = momentum(mass, vx, vy);
  const t = frameIndex * ANALYTICS_DT;

  return {
    t: round(t, 3),
    position_x: round(body.position.x, 2),
    position_y: round(body.position.y, 2),
    velocity_x: round(vx, 2),
    velocity_y: round(vy, 2),
    velocity_magnitude: round(vMag, 2),
    acceleration_x: round(accel.x, 2),
    acceleration_y: round(accel.y, 2),
    acceleration_magnitude: round(accel.magnitude, 2),
    force_x: round(fx, 2),
    force_y: round(fy, 2),
    force_magnitude: round(forceMag, 2),
    kinetic_energy: round(energy, 2),
    momentum: round(mom, 2),
    mass: round(mass, 2),
  };
}

function round(value, decimals = 2) {
  const p = 10 ** decimals;
  return Math.round(value * p) / p;
}

export function recordAnalyticsFrame(body) {
  const store = getBodyAnalyticsStore(body);
  const frame = buildAnalyticsFrame(body, store.prevVelocity, store.frameCount);

  store.history.push(frame);
  if (store.history.length > MAX_HISTORY_FRAMES) {
    store.history.shift();
  }

  store.prevVelocity = { x: body.velocity.x, y: body.velocity.y };
  store.frameCount += 1;

  return frame;
}

export function extractLiveStats(frame) {
  if (!frame) return null;
  return {
    mass: frame.mass,
    velocity: frame.velocity_magnitude,
    acceleration: frame.acceleration_magnitude,
    force: frame.force_magnitude,
    momentum: frame.momentum,
    energy: frame.kinetic_energy,
    position: { x: frame.position_x, y: frame.position_y },
  };
}

export function clearBodyAnalytics(body) {
  if (body?.plugin?.analyticsStore) {
    body.plugin.analyticsStore = null;
  }
}
