import Matter from 'matter-js';
import { drawForceArrow } from './forces.js';
import {
  getEducationalSnapshot,
  setEducationalMass,
  UNIT_LABELS,
} from './unitSystem.js';

const WALL_THICKNESS = 60;

export function createBoundaries(width, height) {
  const opts = {
    isStatic: true,
    label: 'boundary',
    friction: 0.5,
    restitution: 0.2,
    render: {
      fillStyle: '#e2e8f0',
      strokeStyle: '#cbd5e1',
      lineWidth: 1,
    },
  };

  return [
    Matter.Bodies.rectangle(width / 2, height + WALL_THICKNESS / 2 - 8, width + 200, WALL_THICKNESS, opts),
    Matter.Bodies.rectangle(width / 2, -WALL_THICKNESS / 2 + 8, width + 200, WALL_THICKNESS, opts),
    Matter.Bodies.rectangle(-WALL_THICKNESS / 2 + 8, height / 2, WALL_THICKNESS, height + 200, opts),
    Matter.Bodies.rectangle(width + WALL_THICKNESS / 2 - 8, height / 2, WALL_THICKNESS, height + 200, opts),
  ];
}

export function createPhysicsEngine(container, width, height) {
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 1 },
  });

  const render = Matter.Render.create({
    element: container,
    engine,
    options: {
      width,
      height,
      wireframes: false,
      background: '#f8fafc',
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      showAngleIndicator: false,
    },
  });

  const runner = Matter.Runner.create();
  const boundaries = createBoundaries(width, height);
  Matter.Composite.add(engine.world, boundaries);

  const mouse = Matter.Mouse.create(render.canvas);
  const mouseConstraint = Matter.MouseConstraint.create(engine, {
    mouse,
    constraint: {
      stiffness: 0.2,
      render: { visible: false },
    },
  });
  Matter.Composite.add(engine.world, mouseConstraint);
  render.mouse = mouse;

  render.forceArrow = null;

  Matter.Events.on(render, 'afterRender', () => {
    const ctx = render.context;

    if (render.forceArrow) {
      const visible = drawForceArrow(ctx, render.forceArrow);
      if (!visible) render.forceArrow = null;
    }

    const selected = render.selectedBody;
    if (!selected || selected.label === 'boundary') return;

    const vertices = selected.vertices;
    ctx.beginPath();
    ctx.moveTo(vertices[0].x, vertices[0].y);
    for (let i = 1; i < vertices.length; i += 1) {
      ctx.lineTo(vertices[i].x, vertices[i].y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(59, 130, 246, 0.6)';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
  });

  return {
    engine,
    render,
    runner,
    mouse,
    mouseConstraint,
    boundaries,
  };
}

export function startSimulation({ engine, render, runner }) {
  Matter.Render.run(render);
  Matter.Runner.run(runner, engine);
}

export function stopSimulation({ runner, engine }) {
  Matter.Runner.stop(runner);
  Matter.Engine.update(engine, 0);
}

export function resetWorld(engine, boundaries, initialSpawned = []) {
  const world = engine.world;
  const toRemove = Matter.Composite.allBodies(world).filter(
    (b) => b.label !== 'boundary' && !boundaries.includes(b),
  );
  Matter.Composite.remove(world, toRemove);
  if (initialSpawned.length) {
    Matter.Composite.add(world, initialSpawned);
  }
}

export function setGravity(engine, x, y) {
  engine.gravity.x = x;
  engine.gravity.y = y;
}

export function getBodySnapshot(body) {
  if (!body) return null;

  const edu = getEducationalSnapshot(body);

  return {
    id: body.id,
    position: {
      x: Math.round(body.position.x * 10) / 10,
      y: Math.round(body.position.y * 10) / 10,
    },
    velocity: edu.velocityComponents,
    velocitySpeed: edu.velocity,
    mass: edu.mass,
    appliedForce: edu.appliedForce,
    acceleration: edu.acceleration,
    angle: Math.round(body.angle * 100) / 100,
    friction: body.friction ?? 0.3,
    restitution: body.restitution ?? 0.4,
    label: body.label,
    isStatic: body.isStatic,
    unitLabels: UNIT_LABELS,
  };
}

export function applyBodyProperty(body, key, value) {
  if (!body) return;
  const num = Number(value);
  if (key === 'mass') {
    setEducationalMass(body, num);
  } else if (key === 'friction') {
    body.friction = num;
  } else if (key === 'restitution') {
    body.restitution = num;
  }
}

export function findBodyAtPoint(engine, point) {
  const bodies = Matter.Composite.allBodies(engine.world).filter((b) => b.label !== 'boundary');
  const found = Matter.Query.point(bodies, point);
  return found.length ? found[0] : null;
}
