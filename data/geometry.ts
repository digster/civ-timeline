/**
 * Territory authoring helpers.
 *
 * Hand-typing 80 civilizations x several keyframes x ~20 vertices is both
 * unmaintainable and, more importantly, would produce keyframes with *mismatched
 * vertex counts* — which forces the renderer onto its cross-dissolve fallback
 * instead of a true morph.
 *
 * So territories are composed from `blob()`, which always emits exactly
 * `VERTICES` points. Two blobs therefore always share structure, and a
 * civilization authored as "one blob that grows" morphs vertex-for-vertex: the
 * frontier visibly creeps outward instead of cross-fading.
 *
 * The shapes are deliberately STYLIZED, not GIS reconstructions. Ancient
 * polities had frontiers and zones of control, not surveyed borders; drawing
 * crisp accurate outlines would imply a precision the historical record does
 * not support. These read as "roughly here, roughly this big".
 */
import type { Holding, LonLat, Ring, Keyframe } from '../src/data/schema';

/** Every generated ring has this many vertices, guaranteeing morphability. */
export const VERTICES = 28;

/**
 * Deterministic hash -> [0,1). Seeded so a given blob always looks identical
 * across builds (a random() here would make every rebuild a visual diff).
 */
function hashNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface BlobOptions {
  /** Rotation of the ellipse in degrees. */
  rotate?: number;
  /** Seed for the edge irregularity. */
  seed?: number;
  /** 0 = clean ellipse, 1 = very ragged. Default 0.28. */
  irregularity?: number;
}

/**
 * An organic closed ring approximating a territory.
 * `rx`/`ry` are radii in degrees of longitude/latitude.
 */
export function blob(
  lon: number, lat: number, rx: number, ry: number, opts: BlobOptions = {},
): Ring {
  const { rotate = 0, seed = 1, irregularity = 0.28 } = opts;
  const rad = (rotate * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const ring: Ring = [];

  for (let i = 0; i < VERTICES; i++) {
    // NEGATIVE angle => CLOCKWISE winding. This is load-bearing: d3-geo treats
    // rings as spherical polygons, where both sides of a closed ring are finite
    // areas and winding order is the ONLY thing distinguishing "this patch"
    // from "the whole world except this patch". d3-geo wants exterior rings
    // clockwise -- the opposite of the GeoJSON spec (RFC 7946). Wind these
    // counter-clockwise and every territory silently fills the entire globe.
    const angle = -(i / VERTICES) * Math.PI * 2;
    // Two octaves of noise give a coastline-ish wobble rather than a scalloped
    // edge with a single obvious frequency.
    const n1 = hashNoise(seed, i) - 0.5;
    const n2 = hashNoise(seed * 2.3, i * 2) - 0.5;
    const wobble = 1 + (n1 * 0.7 + n2 * 0.3) * irregularity * 2;

    const ex = Math.cos(angle) * rx * wobble;
    const ey = Math.sin(angle) * ry * wobble;

    // Rotate, then convert the longitudinal radius for latitude convergence so
    // high-latitude territories are not stretched absurdly wide.
    const latScale = 1 / Math.max(0.35, Math.cos((lat * Math.PI) / 180));
    const x = lon + (ex * cos - ey * sin) * latScale;
    const y = lat + (ex * sin + ey * cos);

    ring.push([clampLon(x), clampLat(y)]);
  }
  return ring;
}

function clampLon(v: number): number { return Math.max(-179.9, Math.min(179.9, v)); }
function clampLat(v: number): number { return Math.max(-89.9, Math.min(89.9, v)); }

/** Round coordinates to keep the baked JSON small. */
export function quantizeRing(ring: Ring, decimals = 2): Ring {
  const f = 10 ** decimals;
  return ring.map(([lon, lat]) => [
    Math.round(lon * f) / f,
    Math.round(lat * f) / f,
  ] as LonLat);
}

/** Shorthand for a keyframe made of one or more blobs. */
export function kf(year: number, ...rings: Ring[]): Keyframe {
  return { year, rings };
}

/**
 * Convenience for the common case: a single territory that grows and shrinks
 * around one centre. Emits structurally identical keyframes, so it always
 * true-morphs.
 */
export function growing(
  lon: number, lat: number,
  steps: Array<{ year: number; rx: number; ry: number; rotate?: number }>,
  opts: BlobOptions = {},
): Keyframe[] {
  return steps.map((s) =>
    kf(s.year, blob(lon, lat, s.rx, s.ry, { ...opts, rotate: s.rotate ?? opts.rotate })));
}

/** One outline at one date: `[year, lon, lat, rx, ry, rotate?]`. */
type Step = readonly [year: number, lon: number, lat: number, rx: number, ry: number, rotate?: number];

/**
 * Keyframes from a list of dated outlines. The centre may move as well as the
 * size, as British India did from Bengal.
 *
 * Remember that radii are distances, not degrees of longitude: one unit is about
 * 111 km in either direction, wherever on the globe it is. The coast is cut out
 * later, so outlines may spill into the sea but should avoid spilling onto a
 * neighbour's shore.
 */
export function outlines(...steps: Step[]): Keyframe[] {
  // The ragged edge is seeded by where the outline ends up. That keeps it
  // recognisable as it grows, and gives a colony and the country that succeeds
  // it on the same land exactly the same border.
  const [, lon, lat] = steps[steps.length - 1];
  const seed = Math.round(Math.abs(lon) * 10) + Math.round(Math.abs(lat) * 7);
  return steps.map(([year, x, y, rx, ry, rotate = 0]) =>
    kf(year, blob(x, y, rx, ry, { rotate, seed, irregularity: 0.18 })));
}

/** A colony or distant province: the years it was held, then its outlines. */
export function holding(name: string, start: number, end: number, ...steps: Step[]): Holding {
  return { name, start, end, territory: outlines(...steps) };
}
