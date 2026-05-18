import Matter from 'matter-js';
import { DEFAULT_MASS, initEducationalBody } from './unitSystem.js';

const PASTELS = [
  '#fecaca',
  '#fed7aa',
  '#fef08a',
  '#bbf7d0',
  '#a5f3fc',
  '#bfdbfe',
  '#ddd6fe',
  '#fbcfe8',
  '#e9d5ff',
  '#d1fae5',
];

let colorIndex = 0;

function nextColor() {
  const color = PASTELS[colorIndex % PASTELS.length];
  colorIndex += 1;
  return color;
}

function baseRender(fillStyle) {
  return {
    fillStyle,
    strokeStyle: '#94a3b8',
    lineWidth: 1,
  };
}

function finalizeDynamicBody(body) {
  initEducationalBody(body, DEFAULT_MASS);
  return body;
}

export function createRectangle(x, y, w = 80, h = 50) {
  const color = nextColor();
  return finalizeDynamicBody(
    Matter.Bodies.rectangle(x, y, w, h, {
      label: 'spawned',
      restitution: 0.4,
      friction: 0.3,
      render: baseRender(color),
    }),
  );
}

export function createCircle(x, y, radius = 35) {
  const color = nextColor();
  return finalizeDynamicBody(
    Matter.Bodies.circle(x, y, radius, {
      label: 'spawned',
      restitution: 0.5,
      friction: 0.2,
      render: baseRender(color),
    }),
  );
}

export function createPolygon(x, y, sides = 6, radius = 40) {
  const color = nextColor();
  return finalizeDynamicBody(
    Matter.Bodies.polygon(x, y, sides, radius, {
      label: 'spawned',
      restitution: 0.45,
      friction: 0.25,
      render: baseRender(color),
    }),
  );
}

export function createGround(x, y, width = 200, height = 24) {
  const color = '#cbd5e1';
  return Matter.Bodies.rectangle(x, y, width, height, {
    label: 'ground',
    isStatic: true,
    friction: 0.8,
    restitution: 0.1,
    render: {
      fillStyle: color,
      strokeStyle: '#64748b',
      lineWidth: 1,
    },
  });
}

export function isSpawnedBody(body) {
  return body && (body.label === 'spawned' || body.label === 'ground');
}

export function isDeletable(body) {
  return body && body.label !== 'boundary' && !body.isStatic?.();
}
