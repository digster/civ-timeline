/**
 * Event FX layer — the animations that turn a sequence of maps into a story.
 *
 * Each event type has its own visual grammar:
 *   war        arcing strike between the two powers, with a clash burst
 *   conquest   an arrow that lands and plants the victor's colour
 *   migration  a travelling mote trailing a dotted path
 *   conversion expanding rings radiating from the source
 *   collapse   fragments drifting apart from the centre
 *   founding   a blooming ripple where the civilization first appears
 *
 * (The land-recolouring, shaking, fading and hatching that accompany these are
 * applied by the territory layer via overrides from core/eventState.)
 */
import type { CivEvent, LonLat } from '../../data/schema';
import type { ActiveEvent } from '../../core/eventState';
import type { MapProjection } from '../../geo/projection';
import { rgba } from '../palette';

/** Resolves an actor id to its current map position. */
export type AnchorResolver = (civId: string) => LonLat | null;
/** Resolves an actor id to its colour. */
export type ColorResolver = (civId: string) => string;

export function drawEvents(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  active: ActiveEvent[],
  anchorOf: AnchorResolver,
  colorOf: ColorResolver,
): void {
  for (const a of active) {
    switch (a.event.type) {
      case 'war':       drawWar(ctx, projection, a, anchorOf, colorOf); break;
      case 'conquest':  drawConquest(ctx, projection, a, anchorOf, colorOf); break;
      case 'migration': drawMigration(ctx, projection, a, anchorOf, colorOf); break;
      case 'conversion': drawConversion(ctx, projection, a, anchorOf, colorOf); break;
      case 'collapse':  drawCollapse(ctx, projection, a, anchorOf, colorOf); break;
      case 'founding':  drawFounding(ctx, projection, a, anchorOf, colorOf); break;
    }
  }
}

/** Screen-space endpoints for a two-actor event, honouring explicit overrides. */
function endpoints(
  projection: MapProjection,
  event: CivEvent,
  anchorOf: AnchorResolver,
): { from: [number, number]; to: [number, number] } | null {
  const fromLL = event.from ?? (event.actors[0] ? anchorOf(event.actors[0]) : null);
  const toLL = event.to ?? (event.actors[1] ? anchorOf(event.actors[1]) : null);
  if (!fromLL || !toLL) return null;
  const from = projection.project(fromLL);
  const to = projection.project(toLL);
  if (!from || !to) return null;
  return { from, to };
}

/**
 * Quadratic control point that bows a line into an arc, perpendicular to the
 * chord. Gives strikes an trajectory rather than a flat ruler line.
 */
function controlPoint(from: [number, number], to: [number, number], bow = 0.22): [number, number] {
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return [mx - dy * bow, my + dx * bow];
}

/** Point along a quadratic bezier at parameter t. */
function bezierAt(
  p0: [number, number], p1: [number, number], p2: [number, number], t: number,
): [number, number] {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

function drawWar(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const pts = endpoints(projection, a.event, anchorOf);
  if (!pts) return;
  const color = colorOf(a.event.actors[0]);
  const ctrl = controlPoint(pts.from, pts.to);

  ctx.save();
  // The strike line draws progressively, so the attack visibly travels.
  ctx.strokeStyle = rgba(color, a.intensity * 0.85);
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -a.t * 60;
  ctx.beginPath();
  ctx.moveTo(pts.from[0], pts.from[1]);
  ctx.quadraticCurveTo(ctrl[0], ctrl[1], pts.to[0], pts.to[1]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Leading head.
  const head = bezierAt(pts.from, ctrl, pts.to, Math.min(1, a.t * 1.3));
  ctx.fillStyle = rgba(color, a.intensity);
  ctx.beginPath();
  ctx.arc(head[0], head[1], 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Clash burst once the strike lands.
  if (a.t > 0.55) {
    const burst = (a.t - 0.55) / 0.45;
    ctx.strokeStyle = rgba('#ffd9a0', a.intensity * (1 - burst));
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pts.to[0], pts.to[1], 6 + burst * 20, 0, Math.PI * 2);
    ctx.stroke();
    // Radiating spokes read as impact rather than a ripple.
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + burst;
      const r0 = 6 + burst * 12;
      const r1 = r0 + 7;
      ctx.beginPath();
      ctx.moveTo(pts.to[0] + Math.cos(ang) * r0, pts.to[1] + Math.sin(ang) * r0);
      ctx.lineTo(pts.to[0] + Math.cos(ang) * r1, pts.to[1] + Math.sin(ang) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawConquest(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const pts = endpoints(projection, a.event, anchorOf);
  if (!pts) return;
  const color = colorOf(a.event.actors[0]);
  const ctrl = controlPoint(pts.from, pts.to, 0.16);
  const head = bezierAt(pts.from, ctrl, pts.to, Math.min(1, a.t * 1.15));

  ctx.save();
  ctx.strokeStyle = rgba(color, a.intensity * 0.9);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pts.from[0], pts.from[1]);
  // Partial bezier via sampling, so the shaft grows toward the target.
  const steps = 24;
  const limit = Math.min(1, a.t * 1.15);
  for (let i = 1; i <= steps; i++) {
    const p = bezierAt(pts.from, ctrl, pts.to, (i / steps) * limit);
    ctx.lineTo(p[0], p[1]);
  }
  ctx.stroke();

  // Arrowhead oriented along the local tangent.
  const prev = bezierAt(pts.from, ctrl, pts.to, Math.max(0, limit - 0.04));
  const ang = Math.atan2(head[1] - prev[1], head[0] - prev[0]);
  ctx.fillStyle = rgba(color, a.intensity);
  ctx.beginPath();
  ctx.moveTo(head[0], head[1]);
  ctx.lineTo(head[0] - Math.cos(ang - 0.4) * 12, head[1] - Math.sin(ang - 0.4) * 12);
  ctx.lineTo(head[0] - Math.cos(ang + 0.4) * 12, head[1] - Math.sin(ang + 0.4) * 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMigration(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const pts = endpoints(projection, a.event, anchorOf);
  if (!pts) return;
  const color = colorOf(a.event.actors[0]);
  const ctrl = controlPoint(pts.from, pts.to, 0.3);

  ctx.save();
  ctx.strokeStyle = rgba(color, a.intensity * 0.5);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([2, 8]);
  ctx.beginPath();
  ctx.moveTo(pts.from[0], pts.from[1]);
  ctx.quadraticCurveTo(ctrl[0], ctrl[1], pts.to[0], pts.to[1]);
  ctx.stroke();
  ctx.setLineDash([]);

  // A small caravan of motes strung out along the path.
  for (let i = 0; i < 4; i++) {
    const t = Math.max(0, Math.min(1, a.t - i * 0.06));
    const p = bezierAt(pts.from, ctrl, pts.to, t);
    ctx.fillStyle = rgba(color, a.intensity * (1 - i * 0.22));
    ctx.beginPath();
    ctx.arc(p[0], p[1], 4 - i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawConversion(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const sourceId = a.event.actors[0];
  const ll = a.event.from ?? (sourceId ? anchorOf(sourceId) : null);
  if (!ll) return;
  const origin = projection.project(ll);
  if (!origin) return;
  const color = colorOf(sourceId);

  ctx.save();
  // Three staggered rings give a continuous radiating pulse.
  for (let i = 0; i < 3; i++) {
    const phase = (a.t + i / 3) % 1;
    const radius = phase * 140;
    ctx.strokeStyle = rgba(color, a.intensity * (1 - phase) * 0.7);
    ctx.lineWidth = 2.5 * (1 - phase) + 0.5;
    ctx.beginPath();
    ctx.arc(origin[0], origin[1], radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCollapse(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const id = a.event.actors[0];
  const ll = a.event.from ?? (id ? anchorOf(id) : null);
  if (!ll) return;
  const origin = projection.project(ll);
  if (!origin) return;
  const color = colorOf(id);

  ctx.save();
  // Shards fly outward and fade — an empire coming apart.
  const shards = 9;
  for (let i = 0; i < shards; i++) {
    const ang = (i / shards) * Math.PI * 2 + i * 0.7;
    const dist = a.t * 46 * (0.6 + (i % 3) * 0.2);
    const x = origin[0] + Math.cos(ang) * dist;
    const y = origin[1] + Math.sin(ang) * dist;
    const size = (1 - a.t) * 6 + 1.5;
    ctx.fillStyle = rgba(color, a.intensity * (1 - a.t) * 0.9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang + a.t * 2);
    ctx.fillRect(-size / 2, -size / 2, size, size * 0.7);
    ctx.restore();
  }
  ctx.restore();
}

function drawFounding(
  ctx: CanvasRenderingContext2D, projection: MapProjection, a: ActiveEvent,
  anchorOf: AnchorResolver, colorOf: ColorResolver,
): void {
  const id = a.event.actors[0];
  const ll = a.event.from ?? (id ? anchorOf(id) : null);
  if (!ll) return;
  const origin = projection.project(ll);
  if (!origin) return;
  const color = colorOf(id);

  ctx.save();
  const r = a.t * 34;
  ctx.strokeStyle = rgba(color, a.intensity * (1 - a.t));
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(origin[0], origin[1], r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = rgba(color, a.intensity * 0.9);
  ctx.beginPath();
  ctx.arc(origin[0], origin[1], 3.5 * (1 - a.t * 0.4), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
