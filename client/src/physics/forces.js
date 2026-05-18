import { applyEducationalForce, UNIT_LABELS } from './unitSystem.js';

export { UNIT_LABELS };

export function applyForceTowardPoint(body, contactPoint, forceMagnitude) {
  return applyEducationalForce(body, contactPoint, forceMagnitude);
}

export function showForceArrow(render, result, durationMs = 1500) {
  if (!result?.arrow) return;
  render.forceArrow = {
    ...result.arrow,
    expiresAt: Date.now() + durationMs,
  };
}

export function drawForceArrow(ctx, arrow) {
  if (!arrow || Date.now() > arrow.expiresAt) return false;

  const { from, to, label } = arrow;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const headLen = Math.min(18, len * 0.25);
  const endX = to.x - ux * headLen;
  const endY = to.y - uy * headLen;

  ctx.save();
  ctx.strokeStyle = '#f59e0b';
  ctx.fillStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
  ctx.shadowBlur = 8;

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(endX - uy * 8, endY + ux * 8);
  ctx.lineTo(endX + uy * 8, endY - ux * 8);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#b45309';
  const midX = (from.x + to.x) / 2 + 8;
  const midY = (from.y + to.y) / 2 - 8;
  ctx.fillText(label, midX, midY);
  ctx.restore();

  return true;
}
