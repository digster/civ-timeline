/**
 * Everything the map shows at one instant, worked out once per frame.
 *
 * Drawing, labelling and hit-testing all need the same shapes. Sharing one scene
 * means the pointer always picks from exactly what is on screen, and the
 * keyframe interpolation runs once per civilization instead of once per layer.
 */
import type { MappedCivilization } from '../core/lifecycle';
import type { LonLat } from '../data/schema';
import { anchorAt, ringsArea, shapesAt, type RenderShape } from './territory';

export interface SceneItem {
  civ: MappedCivilization;
  shapes: RenderShape[];
  /** Combined opacity of the shapes. */
  alpha: number;
  /** Where the badge sits and events are drawn from. */
  anchor: LonLat;
  /** Approximate area, for deciding who gives way to whom. */
  size: number;
}

/**
 * Resolve the civilizations on the map, LARGEST FIRST. Painting in that order
 * keeps small states visible on top of the empires that surround them.
 */
export function buildScene(civs: readonly MappedCivilization[], year: number): SceneItem[] {
  const items: SceneItem[] = [];
  for (const civ of civs) {
    const shapes = shapesAt(civ, year);
    if (shapes.length === 0) continue;
    items.push({
      civ,
      shapes,
      alpha: shapes.reduce((sum, s) => sum + s.alpha, 0),
      anchor: anchorAt(civ, year),
      size: Math.max(...shapes.map((s) => ringsArea(s.rings))),
    });
  }
  return items.sort((a, b) => b.size - a.size);
}
