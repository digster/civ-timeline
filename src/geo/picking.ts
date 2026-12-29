/**
 * Which civilization is under the pointer.
 *
 * Works on the globe rather than on the canvas. `ctx.isPointInPath()` looks like
 * the obvious tool but mixes units: it runs the path through the context's
 * transform and takes the point as raw device pixels. With the context scaled
 * for a high-density screen the two disagree, and nothing is ever hit.
 */
import { geoContains } from 'd3-geo';
import type { MappedCivilization } from '../core/lifecycle';
import type { MapProjection } from './projection';
import type { SceneItem } from './scene';
import { toGeometry } from './territory';

/** Shapes fainter than this are too close to invisible to respond. */
const MIN_ALPHA = 0.05;

/** `point` is in CSS pixels relative to the stage. Smallest territory wins. */
export function civilizationAt(
  projection: MapProjection, scene: readonly SceneItem[], point: [number, number],
): MappedCivilization | null {
  const lonLat = projection.invert(point);
  if (!lonLat) return null;

  // The scene runs largest to smallest, so walk it backwards: a city-state
  // inside an empire must stay reachable.
  for (let i = scene.length - 1; i >= 0; i--) {
    const { civ, shapes } = scene[i];
    if (shapes.some((s) => s.alpha >= MIN_ALPHA && geoContains(toGeometry(s.rings), lonLat))) {
      return civ;
    }
  }
  return null;
}
