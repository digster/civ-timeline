/**
 * Chooses a colour for every civilization.
 *
 * Two things pull against each other. Civilizations of one region should look
 * related, so each region owns a family of hues. But those are also the ones that
 * share borders, and two blues side by side cannot be told apart. Handing colours
 * out by list position settled that by luck: Tang China and Japan came out all
 * but identical.
 *
 * So colours are assigned by who meets whom. Every pair that is ever on the map
 * together has to differ, and neighbours have to differ a good deal more. Within
 * its family each civilization takes whichever shade best satisfies that, and the
 * assignment is improved until no single change helps.
 *
 * Distances are measured in OKLab, where equal numbers look about equally
 * different. Neighbours are also compared as seen with deuteranopia, the most
 * common form of colour blindness.
 *
 * Runs at build time only, and is deterministic: the same civilizations always
 * get the same colours, though adding one may shift others in its region.
 */
import { geoDistance } from 'd3-geo';
import type { CivSource } from '../data/types';
import type { Keyframe, LonLat, Region, Ring } from '../src/data/schema';

type Vec3 = readonly [number, number, number];

/** Centre of each region's family, as an OKLCH hue. Spread round the circle. */
const FAMILY_HUE: Record<Region, number> = {
  'east-asia': 15,        // crimson
  'south-asia': 45,       // burnt orange
  'near-east': 70,        // amber
  'egypt-nile': 98,       // gold
  africa: 130,            // leaf green
  'islamic-world': 160,   // teal green
  'southeast-asia': 190,  // cyan
  oceania: 220,           // sky
  europe: 257,            // blue
  steppe: 295,            // violet
  americas: 335,          // magenta
};

/** How far a shade may stray from its family's hue, in degrees. */
const FAMILY_SPREAD = 21;
/** Families with many neighbours at once need more room, Europe above all. */
const WIDER_SPREAD: Partial<Record<Region, number>> = { europe: 56, africa: 28, steppe: 28 };

/** The differences to aim for, in OKLab units; 0.02 is about just noticeable. */
const APART = { neighbours: 0.1, neighboursColourBlind: 0.05, others: 0.055 };

/** Lands closer than this count as neighbours: about 600 km, in radians. */
const NEIGHBOUR_GAP = 0.1;

// ---------- Colour space ----------

function oklchToLinear(l: number, c: number, hue: number): Vec3 {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

function linearToOklab([r, g, b]: Vec3): Vec3 {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Linear RGB as it appears with deuteranopia (Machado et al., 2009). */
function deuteranopia([r, g, b]: Vec3): Vec3 {
  return [
    clamp01(0.367322 * r + 0.860646 * g - 0.227968 * b),
    clamp01(0.280085 * r + 0.672501 * g + 0.047413 * b),
    clamp01(-0.01182 * r + 0.04294 * g + 0.968881 * b),
  ];
}

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const toHex = (rgb: Vec3) => `#${rgb.map((v) => {
  const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.round(clamp01(encoded) * 255).toString(16).padStart(2, '0');
}).join('')}`;

function hexToLinear(hex: string): Vec3 {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return [channel(1), channel(3), channel(5)];
}

/** How different two colours look, to typical and to colour-blind viewers. */
export function colourDistance(a: string, b: string): { typical: number; colourBlind: number } {
  const [x, y] = [hexToLinear(a), hexToLinear(b)];
  return {
    typical: distance(linearToOklab(x), linearToOklab(y)),
    colourBlind: distance(linearToOklab(deuteranopia(x)), linearToOklab(deuteranopia(y))),
  };
}

// ---------- Who meets whom ----------

export interface Encounter { a: number; b: number; neighbours: boolean }

interface Circle { centre: LonLat; radius: number }

/** The circle around a ring. Remembered, as each is asked for hundreds of times. */
const circles = new WeakMap<Ring, Circle>();
function circleAround(ring: Ring): Circle {
  let circle = circles.get(ring);
  if (!circle) {
    const mean = (axis: 0 | 1) => ring.reduce((sum, p) => sum + p[axis], 0) / ring.length;
    const centre: LonLat = [mean(0), mean(1)];
    circle = { centre, radius: Math.max(...ring.map((p) => geoDistance(centre, p))) };
    circles.set(ring, circle);
  }
  return circle;
}

/** Rough circles around every land a civilization holds in a given year. */
function reach(civ: CivSource, year: number): Circle[] {
  const at = (frames: Keyframe[]) => frames.reduce((best, f) => (f.year <= year ? f : best), frames[0]).rings;
  return [
    ...at(civ.territory),
    ...(civ.holdings ?? []).filter((h) => year >= h.start && year <= h.end).flatMap((h) => at(h.territory)),
  ].map(circleAround);
}

/** Every pair of civilizations that are ever on the map at the same time. */
export function encounters(civs: readonly CivSource[]): Encounter[] {
  const met: Encounter[] = [];
  for (let a = 0; a < civs.length; a++) {
    for (let b = a + 1; b < civs.length; b++) {
      const from = Math.max(civs[a].start, civs[b].start);
      const to = Math.min(civs[a].end, civs[b].end);
      if (to <= from) continue;
      const neighbours = [0, 0.25, 0.5, 0.75, 1].some((t) => {
        const year = from + (to - from) * t;
        const theirs = reach(civs[b], year);
        return reach(civs[a], year).some((p) => theirs.some((q) =>
          geoDistance(p.centre, q.centre) - p.radius - q.radius < NEIGHBOUR_GAP));
      });
      met.push({ a, b, neighbours });
    }
  }
  return met;
}

// ---------- Assignment ----------

interface Shade { hex: string; lab: Vec3; colourBlindLab: Vec3; stray: number }

/** Every shade a region may use: bright enough to read on the dark map. */
function shadesOf(region: Region): Shade[] {
  const shades: Shade[] = [];
  const spread = WIDER_SPREAD[region] ?? FAMILY_SPREAD;
  for (let l = 0.6; l <= 0.901; l += 0.03) {
    for (const c of [0.07, 0.1, 0.13, 0.16, 0.19]) {
      for (let stray = -spread; stray <= spread; stray += 7) {
        const rgb = oklchToLinear(l, c, FAMILY_HUE[region] + stray);
        if (rgb.some((v) => v < 0 || v > 1)) continue; // not a colour a screen can show
        shades.push({
          hex: toHex(rgb),
          lab: linearToOklab(rgb),
          colourBlindLab: linearToOklab(deuteranopia(rgb)),
          stray: Math.abs(stray) / spread + Math.abs(c - 0.13) * 4,
        });
      }
    }
  }
  return shades;
}

/**
 * How far short of a wanted difference two colours fall, from 0 to 1. Cubed, so
 * that one bad pair counts for more than several slightly close ones.
 */
function shortfall(target: number, a: Vec3, b: Vec3): number {
  const squared = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  // Far enough apart is by far the usual case, and needs no square root.
  return squared >= target * target ? 0 : (1 - Math.sqrt(squared) / target) ** 3;
}

/** How badly two shades clash, given how the civilizations meet. */
function clash(x: Shade, y: Shade, neighbours: boolean): number {
  if (!neighbours) return shortfall(APART.others, x.lab, y.lab);
  return 6 * shortfall(APART.neighbours, x.lab, y.lab)
    + 3 * shortfall(APART.neighboursColourBlind, x.colourBlindLab, y.colourBlindLab);
}

/** A colour for each civilization, by id. */
export function assignColours(civs: readonly CivSource[]): Map<string, string> {
  // Number every shade, region by region, and work out all the clashes up front:
  // the search below asks for the same ones many millions of times.
  const shades: Shade[] = [];
  const palettes = new Map<Region, number[]>();
  for (const { region } of civs) {
    if (palettes.has(region)) continue;
    const added = shadesOf(region);
    palettes.set(region, added.map((_, k) => shades.length + k));
    shades.push(...added);
  }
  const size = shades.length;
  const near = new Float32Array(size * size);
  const far = new Float32Array(size * size);
  for (let x = 0; x < size; x++) {
    for (let y = 0; y <= x; y++) {
      near[x * size + y] = near[y * size + x] = clash(shades[x], shades[y], true);
      far[x * size + y] = far[y * size + x] = clash(shades[x], shades[y], false);
    }
  }

  const options = civs.map((c) => palettes.get(c.region)!);
  const beside: number[][] = civs.map(() => []);
  const elsewhere: number[][] = civs.map(() => []);
  for (const { a, b, neighbours } of encounters(civs)) {
    const list = neighbours ? beside : elsewhere;
    list[a].push(b);
    list[b].push(a);
  }
  const meets = civs.map((_, i): Meetings => ({
    neighbours: Int32Array.from(beside[i]), others: Int32Array.from(elsewhere[i]),
  }));

  // The most crowded choose first, having the least room to manoeuvre. Then
  // everyone reconsiders in turn until nobody can do better alone. That can get
  // stuck short of the best answer, so try many running orders and keep the
  // assignment with the least clashing overall.
  const order = civs.map((_, i) => i)
    .sort((i, j) => beside[j].length - beside[i].length || i - j);
  const straying = shades.map((shade) => shade.stray * 1e-6);
  let best: number[] = [];
  let lowest = Infinity;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const running = attempt === 0 ? order : shuffled(order, attempt);
    const settled = settle(running, options, meets, { near, far, straying });
    if (settled.cost < lowest - MARGIN) [best, lowest] = [settled.chosen, settled.cost];
  }
  return new Map(civs.map((c, i) => [c.id, shades[best[i]].hex]));
}

const ATTEMPTS = 12;

/** The same shuffle every time for a given seed (Fisher-Yates over an LCG). */
function shuffled(items: readonly number[], seed: number): number[] {
  const out = [...items];
  let state = seed * 2654435761;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The least improvement that counts. Machines may differ in the last digit of a
 * cosine; without a margin a tie could then fall differently on each, and the
 * committed data would not match a rebuild elsewhere.
 */
const MARGIN = 1e-9;

/** Everyone a civilization shares the map with. */
interface Meetings { neighbours: Int32Array; others: Int32Array }

/** Clash between any two shades, for neighbours and for others. */
interface Clashes { near: Float32Array; far: Float32Array; straying: number[] }

/**
 * Let each civilization in turn take its best shade until nothing changes.
 * `straying` breaks ties in favour of shades close to the family's own.
 */
function settle(
  order: number[], options: number[][], meets: Meetings[], { near, far, straying }: Clashes,
): { chosen: number[]; cost: number } {
  const NONE = -1;
  const size = straying.length;
  const chosen = new Int32Array(options.length).fill(NONE);
  const costs = new Float64Array(size);

  /**
   * Fill `costs` with the total clash of each shade open to a civilization. Adds
   * up one neighbour at a time across all shades, rather than the reverse: a
   * region's shades are numbered in a row, so this reads the table in order.
   */
  const weigh = (i: number): void => {
    const first = options[i][0];
    const last = first + options[i].length;
    for (let s = first; s < last; s++) costs[s] = straying[s];
    for (const [met, table] of [[meets[i].neighbours, near], [meets[i].others, far]] as const) {
      for (let n = 0; n < met.length; n++) {
        const theirs = chosen[met[n]];
        if (theirs === NONE) continue;
        const row = theirs * size;
        for (let s = first; s < last; s++) costs[s] += table[row + s];
      }
    }
  };

  // Someone whose company has not changed would only choose the same again.
  const unsettled = new Uint8Array(options.length).fill(1);
  for (let round = 0, changed = true; changed && round < 60; round++) {
    changed = false;
    for (const i of order) {
      if (!unsettled[i]) continue;
      unsettled[i] = 0;
      weigh(i);
      let best = chosen[i];
      let lowest = best === NONE ? Infinity : costs[best];
      for (const shade of options[i]) {
        if (costs[shade] < lowest - MARGIN) [best, lowest] = [shade, costs[shade]];
      }
      if (best !== chosen[i]) {
        chosen[i] = best;
        changed = true;
        for (const met of meets[i].neighbours) unsettled[met] = 1;
        for (const met of meets[i].others) unsettled[met] = 1;
      }
    }
  }
  const total = order.reduce((sum, i) => {
    weigh(i);
    return sum + costs[chosen[i]];
  }, 0);
  return { chosen: [...chosen], cost: total };
}
