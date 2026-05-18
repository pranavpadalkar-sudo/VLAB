import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import Matter from 'matter-js';
import {
  createPhysicsEngine,
  createBoundaries,
  startSimulation,
  stopSimulation,
  resetWorld,
  setGravity,
  getBodySnapshot,
  applyBodyProperty,
  findBodyAtPoint,
} from '../physics/engine.js';
import { applyForceTowardPoint, showForceArrow } from '../physics/forces.js';
import {
  createRectangle,
  createCircle,
  createPolygon,
  createGround,
  isSpawnedBody,
} from '../physics/bodyFactory.js';
import { loadWorldState, serializeWorld } from '../physics/worldState.js';

function getSize(container) {
  const rect = container.getBoundingClientRect();
  return {
    width: Math.max(Math.floor(rect.width), 100),
    height: Math.max(Math.floor(rect.height), 100),
  };
}

const PhysicsCanvas = forwardRef(function PhysicsCanvas(
  {
    onSelect,
    onBodyUpdate,
    isPaused,
    spawnType = 'rectangle',
    forceMode = false,
    forceUnits = 1000,
    onForceApplied,
    onAnalyticsSample,
  },
  ref,
) {
  const containerRef = useRef(null);
  const physicsRef = useRef(null);
  const selectedRef = useRef(null);
  const pausedRef = useRef(isPaused);
  const spawnTypeRef = useRef(spawnType);
  const forceModeRef = useRef(forceMode);
  const forceUnitsRef = useRef(forceUnits);
  const spawnRef = useRef(null);
  const callbacksRef = useRef({ onSelect, onBodyUpdate, onForceApplied, onAnalyticsSample });

  pausedRef.current = isPaused;
  spawnTypeRef.current = spawnType;
  forceModeRef.current = forceMode;
  forceUnitsRef.current = forceUnits;
  callbacksRef.current = { onSelect, onBodyUpdate, onForceApplied, onAnalyticsSample };

  useImperativeHandle(ref, () => ({
    deleteSelected: () => {
      const p = physicsRef.current;
      const body = selectedRef.current;
      if (!p || !body || body.label === 'boundary') return;
      Matter.Composite.remove(p.engine.world, body);
      selectBody(null);
    },
    play: () => {
      const p = physicsRef.current;
      if (!p) return;
      Matter.Runner.run(p.runner, p.engine);
    },
    pause: () => {
      const p = physicsRef.current;
      if (!p) return;
      Matter.Runner.stop(p.runner);
    },
    reset: () => {
      const p = physicsRef.current;
      if (!p) return;
      resetWorld(p.engine, p.boundaries);
      selectBody(null);
    },
    setGravity: (x, y) => {
      const p = physicsRef.current;
      if (!p) return;
      setGravity(p.engine, x, y);
    },
    setBodyProperty: (key, value) => {
      const body = selectedRef.current;
      if (!body) return;
      applyBodyProperty(body, key, value);
      callbacksRef.current.onBodyUpdate?.(getBodySnapshot(body));
    },
    getSelected: () => selectedRef.current,
    serializeWorld: () => {
      const p = physicsRef.current;
      if (!p) return null;
      return serializeWorld(p.engine, p.boundaries);
    },
    loadWorldState: (worldState) => {
      const p = physicsRef.current;
      if (!p || !worldState) return null;
      const result = loadWorldState(p.engine, p.boundaries, worldState);
      selectBody(null);
      return result;
    },
  }));

  function selectBody(body) {
    const p = physicsRef.current;
    if (!p) return;
    selectedRef.current = body;
    p.render.selectedBody = body;
    const snapshot = getBodySnapshot(body);
    callbacksRef.current.onSelect?.(snapshot);
    callbacksRef.current.onBodyUpdate?.(snapshot);
  }

  function spawn(type, x, y) {
    const p = physicsRef.current;
    if (!p) return;
    const { width, height } = p.render.options;
    const cx = x ?? width / 2 + (Math.random() - 0.5) * 80;
    const cy = y ?? height / 2 + (Math.random() - 0.5) * 60;

    let body;
    switch (type) {
      case 'rectangle':
        body = createRectangle(cx, cy);
        break;
      case 'circle':
        body = createCircle(cx, cy);
        break;
      case 'polygon':
        body = createPolygon(cx, cy);
        break;
      case 'ground':
        body = createGround(cx, cy);
        break;
      default:
        return;
    }

    Matter.Composite.add(p.engine.world, body);
    selectBody(body);
  }

  spawnRef.current = spawn;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let physics = null;
    let rafId = null;
    let resizeObserver = null;

    const teardown = () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      if (!physics) return;

      const canvas = physics.render.canvas;
      canvas?.removeEventListener('mousedown', onMouseDown);
      canvas?.removeEventListener('dblclick', onDoubleClick);

      Matter.Render.stop(physics.render);
      Matter.Runner.stop(physics.runner);
      Matter.Engine.clear(physics.engine);
      container.replaceChildren();
      physicsRef.current = null;
      physics = null;
    };

    const clientToWorld = (e) => {
      const canvas = physics.render.canvas;
      const bounds = canvas.getBoundingClientRect();
      const scaleX = physics.render.options.width / bounds.width;
      const scaleY = physics.render.options.height / bounds.height;
      return {
        x: (e.clientX - bounds.left) * scaleX,
        y: (e.clientY - bounds.top) * scaleY,
      };
    };

    const onMouseDown = (e) => {
      if (!physics) return;

      if (forceModeRef.current) {
        e.preventDefault();
        const body = selectedRef.current;
        const point = clientToWorld(e);

        if (body && isSpawnedBody(body) && !body.isStatic) {
          const result = applyForceTowardPoint(body, point, forceUnitsRef.current);
          if (result) {
            showForceArrow(physics.render, result);
            selectBody(body);
          }
        }

        callbacksRef.current.onForceApplied?.();
        return;
      }

      const point = clientToWorld(e);
      setTimeout(() => {
        const body = findBodyAtPoint(physics.engine, point);
        if (body && isSpawnedBody(body)) {
          selectBody(body);
        } else if (!physics.mouseConstraint.body) {
          selectBody(null);
        }
      }, 10);
    };

    const onDoubleClick = (e) => {
      if (!physics || forceModeRef.current) return;
      e.preventDefault();
      const point = clientToWorld(e);
      spawnRef.current?.(spawnTypeRef.current, point.x, point.y);
    };

    const resize = () => {
      if (!physics) return;
      const { width, height } = getSize(container);
      const canvas = physics.render.canvas;

      canvas.width = width;
      canvas.height = height;
      physics.render.options.width = width;
      physics.render.options.height = height;

      Matter.Composite.remove(physics.engine.world, physics.boundaries);
      physics.boundaries = createBoundaries(width, height);
      Matter.Composite.add(physics.engine.world, physics.boundaries);
    };

    const boot = () => {
      const { width, height } = getSize(container);
      if (width < 50 || height < 50) {
        rafId = requestAnimationFrame(boot);
        return;
      }

      physics = createPhysicsEngine(container, width, height);
      physicsRef.current = physics;
      physics.render.selectedBody = null;

      startSimulation(physics);

      const canvas = physics.render.canvas;
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.addEventListener('mousedown', onMouseDown);
      canvas.addEventListener('dblclick', onDoubleClick);

      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(container);

      const tick = () => {
        const body = selectedRef.current;
        if (body && isSpawnedBody(body)) {
          callbacksRef.current.onAnalyticsSample?.(body);
          if (!pausedRef.current) {
            callbacksRef.current.onBodyUpdate?.(getBodySnapshot(body));
          }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    boot();

    return teardown;
  }, []);

  useEffect(() => {
    const p = physicsRef.current;
    if (!p) return;
    if (isPaused) {
      Matter.Runner.stop(p.runner);
    } else {
      Matter.Runner.run(p.runner, p.engine);
    }
  }, [isPaused]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-0 min-h-0 w-full overflow-hidden bg-[#f8fafc] ${
        forceMode ? 'cursor-crosshair' : ''
      }`}
      aria-label="Physics simulation canvas"
    />
  );
});

export default PhysicsCanvas;
