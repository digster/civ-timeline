/**
 * The line an event travels along, from one place to another.
 *
 * Normally that is a gentle arc across the screen. The exception is a journey
 * that is shorter across the date line, like Tahiti to New Zealand. The map is
 * cut there, so a straight screen line runs the long way round the world. Those
 * routes are plotted in longitude instead: they leave one edge of the map and
 * come back in at the other, as two separate lines.
 */
import type { LonLat } from '../data/schema';
import type { MapProjection } from './projection';

export type Point = [number, number];

export interface Route {
  /** Position after covering a fraction `t` (0-1) of the journey. */
  at(t: number): Point;
  /** Polylines covering the journey from its start up to fraction `t`. */
  lines(t: number): Point[][];
}

/** Samples along a full route; plenty for a smooth curve at any zoom. */
const STEPS = 48;

/** `bow` is how far the arc bulges, as a fraction of the distance covered. */
export function buildRoute(
  projection: MapProjection, from: LonLat, to: LonLat, bow: number,
): Route | null {
  return Math.abs(to[0] - from[0]) > 180
    ? acrossDateLine(projection, from, to, bow)
    : acrossScreen(projection, from, to, bow);
}

function acrossScreen(projection: MapProjection, from: LonLat, to: LonLat, bow: number): Route | null {
  const a = projection.project(from);
  const b = projection.project(to);
  if (!a || !b) return null;

  // Quadratic bezier whose control point sits off the chord, perpendicular to it.
  const control: Point = [
    (a[0] + b[0]) / 2 - (b[1] - a[1]) * bow,
    (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow,
  ];
  const at = (t: number): Point => {
    const u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * control[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * control[1] + t * t * b[1],
    ];
  };
  return { at, lines: (t) => [sample(at, 0, t)] };
}

function acrossDateLine(projection: MapProjection, from: LonLat, to: LonLat, bow: number): Route | null {
  // Unroll the destination past the edge, so longitude runs on without a jump.
  const span = to[0] - from[0] + (to[0] > from[0] ? -360 : 360);
  const edge = span > 0 ? 180 : -180;
  const crossing = (edge - from[0]) / span;

  const place = (t: number, side: 'before' | 'after'): Point => {
    const lon = from[0] + span * t - (side === 'after' ? 2 * edge : 0);
    const lat = from[1] + (to[1] - from[1]) * t - Math.abs(span) * bow * 0.5 * Math.sin(Math.PI * t);
    // Stop a hair short of the cut, where the two edges of the map are the same
    // meridian and rounding could put us on the wrong one.
    return projection.project([Math.max(-179.999, Math.min(179.999, lon)), lat])!;
  };
  const at = (t: number): Point => place(t, t <= crossing ? 'before' : 'after');

  return {
    at,
    lines: (t) => t <= crossing
      ? [sample(at, 0, t)]
      : [
        sample((s) => place(s, 'before'), 0, crossing),
        sample((s) => place(s, 'after'), crossing, t),
      ],
  };
}

function sample(at: (t: number) => Point, from: number, to: number): Point[] {
  const steps = Math.max(1, Math.ceil((to - from) * STEPS));
  return Array.from({ length: steps + 1 }, (_, i) => at(i === steps ? to : from + ((to - from) * i) / steps));
}
