/**
 * Resolves a civilization's territory at an arbitrary (fractional) year.
 *
 * THE MORPHING PROBLEM
 * Territory is authored as sparse keyframes. Between two keyframes we must
 * produce a shape for *every* frame. Interpolating between two arbitrary
 * polygons is a genuinely hard geometry problem (correspondence, topology
 * changes, splitting/merging landmasses), so we use a two-tier strategy:
 *
 *   1. VERTEX LERP — when consecutive keyframes have identical ring counts and
 *      identical vertex counts per ring, the authoring has kept correspondence,
 *      so we linearly interpolate point-for-point. This is a true morph: the
 *      border visibly creeps outward as an empire expands.
 *
 *   2. CROSS-DISSOLVE — otherwise we draw both shapes, fading one out and the
 *      other in, each easing in scale toward its own centroid. Robust for any
 *      topology change (an empire fragmenting into three successor states),
 *      and still reads as growth or collapse.
 *
 * Authoring guideline: keep vertex counts stable across a civilization's
 * keyframes so tier 1 applies. Tier 2 is the safety net, not the target.
 */
import type { Civilization, Holding, Keyframe, LonLat, Ring } from '../data/schema';
import type { Exit, MappedCivilization } from '../core/lifecycle';

/** A shape ready to draw, with the alpha and scale it should be drawn at. */
export interface RenderShape {
  rings: Ring[];
  /** 0-1 opacity multiplier. */
  alpha: number;
  /** Scale about the shape centroid; 1 = natural size. */
  scale: number;
}

/** Years over which a civilization fades in at birth and out at death. */
export const BIRTH_FADE = 60;
export const DEATH_FADE = 80;
/** Minimum opacity for a civilization that exists but has only just appeared. */
export const BIRTH_FLOOR = 0.18;

/** Smoothstep easing — softens the ends of every transition. */
export function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** Mean vertex position of a ring set, used as the scaling origin. */
export function centroid(rings: Ring[]): LonLat {
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      sumX += lon;
      sumY += lat;
      count++;
    }
  }
  return count === 0 ? [0, 0] : [sumX / count, sumY / count];
}

/**
 * GeoJSON for a ring set. Every ring is its own polygon: in GeoJSON the second
 * ring of a Polygon is a HOLE, so separate lands must not share one.
 */
export function toGeometry(rings: Ring[]): GeoJSON.MultiPolygon {
  return {
    type: 'MultiPolygon',
    // GeoJSON requires closed rings; our authored rings are open.
    coordinates: rings.map((ring) => [[...ring, ring[0]]]),
  };
}

/** Approximate area in square degrees at the equator, for ranking by size. */
export function ringsArea(rings: Ring[]): number {
  let total = 0;
  for (const ring of rings) {
    let twice = 0;
    let lat = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x0, y0] = ring[i];
      const [x1, y1] = ring[(i + 1) % ring.length];
      twice += x0 * y1 - x1 * y0;
      lat += y0;
    }
    total += Math.abs(twice / 2) * Math.cos((lat / ring.length) * (Math.PI / 180));
  }
  return total;
}

/** True when two keyframes share ring/vertex structure, enabling a true morph. */
export function isMorphable(a: Keyframe, b: Keyframe): boolean {
  if (a.rings.length !== b.rings.length) return false;
  for (let i = 0; i < a.rings.length; i++) {
    if (a.rings[i].length !== b.rings[i].length) return false;
  }
  return true;
}

/**
 * Point-for-point linear interpolation between structurally matching ring sets.
 * Caller must have verified `isMorphable` first.
 */
export function lerpRings(a: Ring[], b: Ring[], t: number): Ring[] {
  const out: Ring[] = new Array(a.length);
  for (let r = 0; r < a.length; r++) {
    const ringA = a[r];
    const ringB = b[r];
    const ring: Ring = new Array(ringA.length);
    for (let i = 0; i < ringA.length; i++) {
      const [ax, ay] = ringA[i];
      const [bx, by] = ringB[i];
      ring[i] = [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    out[r] = ring;
  }
  return out;
}

/**
 * Locate the keyframe pair bracketing `year`.
 * Returns matching indices when the year sits on or outside a keyframe.
 */
export function bracket(frames: Keyframe[], year: number): { a: number; b: number; t: number } {
  if (frames.length === 0) throw new Error('territory has no keyframes');
  if (year <= frames[0].year) return { a: 0, b: 0, t: 0 };

  const last = frames.length - 1;
  if (year >= frames[last].year) return { a: last, b: last, t: 0 };

  // Linear scan: keyframe arrays are short (typically 3-8 entries), so a binary
  // search would cost more in complexity than it saves in cycles.
  for (let i = 0; i < last; i++) {
    if (year >= frames[i].year && year < frames[i + 1].year) {
      const span = frames[i + 1].year - frames[i].year;
      const t = span === 0 ? 0 : (year - frames[i].year) / span;
      return { a: i, b: i + 1, t };
    }
  }
  return { a: last, b: last, t: 0 };
}

/** Share of a conquest during which the land changes colour before it fades. */
export const CONQUEST_HOLD = 0.5;

/** Progress through a civilization's exit: 0 until its event begins, then to 1. */
export function exitProgress(exit: Exit, year: number): number {
  return Math.min(1, Math.max(0, (year - exit.from) / (exit.to - exit.from)));
}

/**
 * Life-cycle opacity: fades a civilization in shortly after `start` and out as
 * it approaches `end`, so polities do not pop into and out of existence.
 *
 * Three cases do not fade on the plain dates (see core/lifecycle.ts): one that
 * is finished off by an event fades with that event, and one that reaches
 * either edge of the timeline does not fade at that edge at all.
 * Returns 0 whenever nothing should be drawn.
 */
export function lifecycleAlpha(civ: MappedCivilization, year: number): number {
  const { visibleFrom, visibleTo, fadesIn, ongoing, exit } = civ.lifecycle;
  if (year < visibleFrom || year > visibleTo) return 0;

  // Guard against fade windows longer than the civilization itself (short-lived
  // polities like the Rashidun Caliphate), which would otherwise never reach
  // full opacity or would fade in and out simultaneously.
  const span = civ.end - civ.start;
  const birth = Math.min(BIRTH_FADE, span / 2);
  const death = Math.min(DEATH_FADE, span / 2);

  // The rising edge has a visible floor: a civilization that exists should
  // never be completely invisible, or the map is blank at the timeline start
  // (and at every civilization's founding frame). The falling edge has NO
  // floor, so a civilization still fades out completely at its end.
  const rising = !fadesIn || birth <= 0
    ? 1
    : Math.max(BIRTH_FLOOR, smoothstep((year - civ.start) / birth));

  let falling = 1;
  if (exit) {
    const p = exitProgress(exit, year);
    // Conquered land takes the victor's colour first and only then gives way to
    // the victor's own territory; a collapse just comes apart from the start.
    falling = exit.cause === 'conquest'
      ? 1 - smoothstep((p - CONQUEST_HOLD) / (1 - CONQUEST_HOLD))
      : 1 - smoothstep(p);
  } else if (!ongoing && death > 0) {
    falling = smoothstep((civ.end - year) / death);
  }
  return Math.min(rising, falling);
}

/**
 * Produce the drawable shapes for a civilization at `year`.
 *
 * Returns an empty array when it is not on the map. The heartland is one shape
 * when morphing or resting on a keyframe and two mid cross-dissolve; each
 * holding adds its own after it.
 */
export function shapesAt(civ: MappedCivilization, year: number): RenderShape[] {
  const alpha = lifecycleAlpha(civ, year);
  if (alpha <= 0) return [];

  const shapes = interpolate(civ.territory, year, alpha);
  for (const holding of civ.holdings ?? []) {
    const held = holdingAlpha(holding, civ, year);
    if (held > 0) shapes.push(...interpolate(holding.territory, year, alpha * held));
  }
  return shapes;
}

/** Years over which a holding fades in when won and out when lost. */
export const HOLDING_FADE = 12;

function holdingAlpha({ start, end }: Holding, civ: Civilization, year: number): number {
  const fade = Math.min(HOLDING_FADE, (end - start) / 2);
  // Held from the very start, or to the very end, it shares its owner's fade.
  const rising = start <= civ.start ? 1 : smoothstep((year - start) / fade);
  const falling = end >= civ.end ? 1 : smoothstep((end - year) / fade);
  return Math.min(rising, falling);
}

/** Shapes at `year` regardless of lifespan, clamped to the authored keyframes. */
function interpolate(frames: Keyframe[], year: number, alpha: number): RenderShape[] {
  const { a, b, t } = bracket(frames, year);

  // Resting on (or clamped to) a single keyframe.
  if (a === b) {
    return [{ rings: frames[a].rings, alpha, scale: 1 }];
  }

  const frameA = frames[a];
  const frameB = frames[b];
  const eased = smoothstep(t);

  if (isMorphable(frameA, frameB)) {
    return [{ rings: lerpRings(frameA.rings, frameB.rings, eased), alpha, scale: 1 }];
  }

  // Cross-dissolve fallback. Each shape also eases in scale toward/away from
  // its own centroid so the swap reads as growth rather than a hard cut.
  return [
    { rings: frameA.rings, alpha: alpha * (1 - eased), scale: 1 + 0.06 * eased },
    { rings: frameB.rings, alpha: alpha * eased, scale: 0.94 + 0.06 * eased },
  ];
}

/**
 * Representative map position for a civilization (for emblems, labels and event
 * marks): the middle of its heartland, wherever else it holds land. Always answers: outside its lifespan this is the last known position,
 * because an event outlives the civilization it destroys and still needs
 * somewhere to be drawn.
 */
export function anchorAt(civ: Civilization, year: number): LonLat {
  const shapes = interpolate(civ.territory, year, 1);
  // Use the most opaque shape so the emblem tracks the dominant form mid-dissolve.
  let best = shapes[0];
  for (const s of shapes) if (s.alpha > best.alpha) best = s;
  return centroid(best.rings);
}
