/**
 * Everything the map shows at one instant, worked out once per frame.
 *
 * Drawing, labelling and hit-testing all need the same shapes. Sharing one scene
 * means the pointer always picks from exactly what is on screen, and the
 * keyframe interpolation runs once per civilization instead of once per layer.
 */
import type { MappedCivilization } from '../core/lifecycle';
import type { LonLat } from '../data/schema';
import { resolveAt, ringsArea, type RenderShape } from './territory';

export interface SceneItem {
  civ: MappedCivilization;
  shapes: RenderShape[];
  /** Opacity of the civilization as a whole. */
  alpha: number;
  /** Where the badge sits and events are drawn from. */
  anchor: LonLat;
  /** Approximate total area, for deciding who gives way to whom. */
  size: number;
}

/**
 * Resolve the civilizations on the map, LARGEST FIRST. Painting in that order
 * keeps small states visible on top of the empires that surround them.
 */
export function buildScene(civs: readonly MappedCivilization[], year: number): SceneItem[] {
  const items: SceneItem[] = [];
  for (const civ of civs) {
    const at = resolveAt(civ, year);
    if (!at) continue;
    let size = 0;
    for (const shape of at.shapes) size += ringsArea(shape.rings);
    items.push({ civ, ...at, size });
  }
  return items.sort((a, b) => b.size - a.size);
}
