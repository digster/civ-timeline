/**
 * Where each badge goes and how much of it there is room for.
 *
 * Around 1500 some sixteen European states share a patch of screen that three
 * full emblems would fill. Each badge, most important first, gets the largest
 * size that fits somewhere NEAR its proper place: it may slide a few pixels off
 * its anchor to clear those already set down. Only the lesser one ever moves, so
 * great powers sit exactly where they belong and hold still while smaller
 * neighbours come and go.
 */

/** Emblem radii in pixels, largest first; keep in step with main.css. */
export const RADII = { full: 17, small: 12, tiny: 8, dot: 5 } as const;

export type BadgeSize = keyof typeof RADII;

const SIZES = Object.keys(RADII) as BadgeSize[];

/** How close emblems may come, as a share of touching. */
const TOLERANCE = 0.85;
/**
 * How far a badge may slide from its anchor, in pixels. The smaller the further:
 * a full emblem would rather shrink than wander, but a dot has nothing left to
 * give up, and is better beside its neighbour than on top of its picture.
 */
export const REACH: Record<BadgeSize, number> = { full: 10, small: 11, tiny: 13, dot: 20 };
/** Rounds of sliding clear of one neighbour, perhaps into another. */
const ROUNDS = 6;

export interface Slot {
  x: number;
  y: number;
  /** Emblem radius. */
  r: number;
  size: BadgeSize;
}

/**
 * Lay out badges anchored at `anchors`, most important first. `shrink` scales
 * everything down for small screens.
 */
export function layoutBadges(anchors: readonly (readonly [number, number])[], shrink = 1): Slot[] {
  const slots: Slot[] = [];
  for (const [x, y] of anchors) {
    let slot: Slot | null = null;
    for (const size of SIZES) {
      const r = RADII[size] * shrink;
      const spot = clearSpot(x, y, r, slots, REACH[size] * shrink);
      if (spot) {
        slot = { x: spot[0], y: spot[1], r, size };
        break;
      }
    }
    // Even a dot may be boxed in. It then stays put, on top of what is there.
    slots.push(slot ?? { x, y, r: RADII.dot * shrink, size: 'dot' });
  }
  return slots;
}

/** The place nearest to (x, y) where a circle clears `slots`, if one is in reach. */
function clearSpot(
  x: number, y: number, r: number, slots: readonly Slot[], reach: number,
): [number, number] | null {
  // Most of the map is nowhere near; look only at what could be touched.
  const near = slots.filter((s) => {
    const range = (s.r + r) * TOLERANCE + reach;
    return Math.abs(s.x - x) < range && Math.abs(s.y - y) < range;
  });

  let px = x;
  let py = y;
  for (let round = 0; round <= ROUNDS; round++) {
    let clear = true;
    for (const s of near) {
      const need = (s.r + r) * TOLERANCE;
      const dx = px - s.x;
      const dy = py - s.y;
      const gap = Math.hypot(dx, dy);
      if (gap >= need - 1e-6) continue;
      clear = false;
      // Straight away from the neighbour; upwards if exactly on top of it.
      px = gap > 0 ? s.x + (dx / gap) * need : s.x;
      py = gap > 0 ? s.y + (dy / gap) * need : s.y - need;
    }
    if (Math.hypot(px - x, py - y) > reach) return null;
    if (clear) return [px, py];
  }
  return null;
}
