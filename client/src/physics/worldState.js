import Matter from 'matter-js';
import { getEducationalMass, initEducationalBody, setEducationalMass } from './unitSystem.js';
import { createCircle, createGround, createPolygon, createRectangle } from './bodyFactory.js';

function inferBodyType(body) {
  if (body.label === 'ground') return 'ground';
  if (body.circleRadius) return 'circle';
  if (body.vertices?.length > 4) return 'polygon';
  return 'rectangle';
}

export function serializeBody(body) {
  const type = inferBodyType(body);
  const bounds = body.bounds;

  const data = {
    type,
    label: body.label,
    x: body.position.x,
    y: body.position.y,
    angle: body.angle,
    vx: body.velocity.x,
    vy: body.velocity.y,
    mass: getEducationalMass(body),
    friction: body.friction,
    restitution: body.restitution,
    isStatic: body.isStatic,
    fillStyle: body.render?.fillStyle ?? '#bfdbfe',
  };

  if (type === 'circle') {
    data.radius = body.circleRadius;
  } else if (type === 'polygon') {
    data.sides = body.vertices?.length ?? 6;
    data.radius = Math.max(
      (bounds.max.x - bounds.min.x) / 2,
      (bounds.max.y - bounds.min.y) / 2,
    );
  } else {
    data.width = bounds.max.x - bounds.min.x;
    data.height = bounds.max.y - bounds.min.y;
  }

  return data;
}

export function serializeWorld(engine, boundaries) {
  const objects = Matter.Composite.allBodies(engine.world)
    .filter((b) => b.label !== 'boundary' && !boundaries.includes(b))
    .map(serializeBody);

  return {
    objects,
    constraints: [],
    gravity: {
      x: engine.gravity.x,
      y: engine.gravity.y,
    },
    analytics: {},
  };
}

function applyRender(body, fillStyle) {
  if (!fillStyle) return;
  body.render.fillStyle = fillStyle;
  body.render.strokeStyle = '#94a3b8';
  body.render.lineWidth = 1;
}

export function createBodyFromState(obj) {
  let body;

  switch (obj.type) {
    case 'circle':
      body = createCircle(obj.x, obj.y, obj.radius ?? 35);
      break;
    case 'polygon':
      body = createPolygon(obj.x, obj.y, obj.sides ?? 6, obj.radius ?? 40);
      break;
    case 'ground':
      body = createGround(obj.x, obj.y, obj.width ?? 200, obj.height ?? 24);
      break;
    case 'rectangle':
    default:
      body = createRectangle(obj.x, obj.y, obj.width ?? 80, obj.height ?? 50);
      break;
  }

  if (!obj.isStatic && obj.mass) {
    setEducationalMass(body, obj.mass);
  } else if (obj.isStatic) {
    Matter.Body.setStatic(body, true);
  }

  body.friction = obj.friction ?? body.friction;
  body.restitution = obj.restitution ?? body.restitution;
  applyRender(body, obj.fillStyle);

  Matter.Body.setAngle(body, obj.angle ?? 0);
  Matter.Body.setVelocity(body, { x: obj.vx ?? 0, y: obj.vy ?? 0 });

  if (!body.plugin) body.plugin = {};
  initEducationalBody(body, obj.mass ?? getEducationalMass(body));

  return body;
}

export function loadWorldState(engine, boundaries, worldState) {
  const toRemove = Matter.Composite.allBodies(engine.world).filter(
    (b) => b.label !== 'boundary' && !boundaries.includes(b),
  );
  Matter.Composite.remove(engine.world, toRemove);

  const gravity = worldState?.gravity ?? { x: 0, y: 1 };
  engine.gravity.x = gravity.x;
  engine.gravity.y = gravity.y;

  const objects = worldState?.objects ?? [];
  const bodies = objects.map(createBodyFromState);
  if (bodies.length) {
    Matter.Composite.add(engine.world, bodies);
  }

  return { gravity, bodies };
}
