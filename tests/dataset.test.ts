/**
 * Guards the authored dataset itself. These are content tests, not code tests:
 * with 110 civilizations and 73 events, an authoring slip is far more likely
 * than a logic slip, and most such slips fail silently at render time.
 */
import { describe, it, expect } from 'vitest';
import { geoArea } from 'd3-geo';
import { allCivilizations, events, eras } from '../data/index';
import { prepare, validateDataset } from '../src/data/loader';
import { shapesAt, toGeometry } from '../src/geo/territory';
import { civColor } from '../src/render/palette';
import { EMBLEM_MAP } from '../data/emblem-map';
import type { CivSource } from '../data/types';
import { MODERN_RULE } from '../data/civilizations/modern-states';
import type { Keyframe } from '../src/data/schema';
import { MOTIFS } from '../scripts/motifs';
import { bakeDataset, TIMELINE } from '../scripts/bake';
import { VERTICES } from '../data/geometry';

/** Every keyframe a civilization is drawn from, at home and abroad. */
const keyframesOf = (c: CivSource) => [
  ...c.territory.map((kf) => ({ ...kf, where: `${c.id} @ ${kf.year}` })),
  ...(c.holdings ?? []).flatMap((h) =>
    h.territory.map((kf) => ({ ...kf, where: `${c.id} / ${h.name} @ ${kf.year}` }))),
];

describe('dataset integrity', () => {
  it('passes the same validator the browser uses', () => {
    expect(() => validateDataset(JSON.parse(JSON.stringify(bakeDataset())))).not.toThrow();
  });

  it('has unique civilization ids', () => {
    const ids = allCivilizations.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  /** Included by rule rather than by taste; see data/civilizations/modern-states.ts. */
  it('shows every country that meets the rule for modern states, up to today', () => {
    const byId = new Map(allCivilizations.map((c) => [c.id, c]));
    for (const id of [...MODERN_RULE.population, ...MODERN_RULE.land]) {
      expect(byId.get(id)?.end, id).toBe(TIMELINE.end);
    }
  });

  /** REGRESSION: after 1900 the map dwindled from ten civilizations to three. */
  it.each([1850, 1900, 1925, 1950, 1975, 2025])('keeps the map populated in %i', (year) => {
    const alive = allCivilizations.filter((c) => year >= c.start && year <= c.end);
    expect(alive.length).toBeGreaterThan(20);
  });

  it('hands a colony over without redrawing its border', () => {
    const last = (kfs: Keyframe[]) => kfs[kfs.length - 1].rings;
    const byId = new Map(allCivilizations.map((c) => [c.id, c]));
    const held = (owner: string, name: string) =>
      last(byId.get(owner)!.holdings!.find((h) => h.name === name)!.territory);
    expect(held('france-empire', 'Algeria')).toEqual(byId.get('algeria')!.territory[0].rings);
    expect(held('britain-empire', 'Nigeria')).toEqual(byId.get('nigeria')!.territory[0].rings);
    expect(held('dutch-republic', 'Java')).toEqual(byId.get('indonesia')!.territory[0].rings);
  });

  it('has unique event ids', () => {
    const ids = events.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('covers every region and a broad span of history', () => {
    expect(allCivilizations.length).toBeGreaterThanOrEqual(80);
    const regions = new Set(allCivilizations.map((c) => c.region));
    expect(regions.size).toBe(11);
  });

  it('keeps every civilization inside the timeline with end after start', () => {
    for (const c of allCivilizations) {
      expect(c.end, c.id).toBeGreaterThan(c.start);
      expect(c.start, c.id).toBeGreaterThanOrEqual(TIMELINE.start);
      expect(c.end, c.id).toBeLessThanOrEqual(TIMELINE.end);
    }
  });

  it('keeps every event inside every actor lifespan', () => {
    const byId = new Map(allCivilizations.map((c) => [c.id, c]));
    for (const e of events) {
      for (const actor of e.actors) {
        const civ = byId.get(actor);
        expect(civ, `${e.id} -> ${actor}`).toBeDefined();
        expect(e.year, `${e.id} -> ${actor}`).toBeGreaterThanOrEqual(civ!.start);
        expect(e.year, `${e.id} -> ${actor}`).toBeLessThanOrEqual(civ!.end);
      }
    }
  });

  it('gives two-actor event types both actors', () => {
    for (const e of events) {
      if (e.type === 'war' || e.type === 'conquest') {
        expect(e.actors.length, e.id).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('has ascending territory keyframes with valid coordinates', () => {
    for (const c of allCivilizations) {
      expect(c.territory.length, c.id).toBeGreaterThan(0);
      let prev = -Infinity;
      for (const kf of c.territory) {
        expect(kf.year, c.id).toBeGreaterThan(prev);
        prev = kf.year;
        for (const ring of kf.rings) {
          expect(ring.length, c.id).toBeGreaterThanOrEqual(3);
          for (const [lon, lat] of ring) {
            expect(Number.isFinite(lon) && lon >= -180 && lon <= 180, c.id).toBe(true);
            expect(Number.isFinite(lat) && lat >= -90 && lat <= 90, c.id).toBe(true);
          }
        }
      }
    }
  });

  /**
   * REGRESSION: d3-geo reads a counter-clockwise ring as "the whole sphere
   * minus this patch", which silently fills the entire globe. A ring wound the
   * wrong way has spherical area near 4pi instead of near 0.
   */
  it('winds every territory ring clockwise for d3-geo', () => {
    const HEMISPHERE = 2 * Math.PI;
    for (const c of allCivilizations) {
      for (const { rings, where } of keyframesOf(c)) {
        for (const ring of rings) {
          const area = geoArea(toGeometry([ring]));
          expect(area, `${where} is inverted (area ${area.toFixed(2)})`).toBeLessThan(HEMISPHERE);
          expect(area, `${where} is degenerate`).toBeGreaterThan(0);
        }
      }
    }
  });

  /**
   * Constant vertex counts are what let the renderer take the true vertex-lerp
   * morph path instead of falling back to cross-dissolve.
   */
  it('keeps generated rings at a constant vertex count so keyframes can morph', () => {
    for (const c of allCivilizations) {
      for (const { rings, where } of keyframesOf(c)) {
        for (const ring of rings) {
          expect(ring.length, where).toBe(VERTICES);
        }
      }
    }
  });

  /**
   * REGRESSION: a lon/lat blob cannot wrap the antimeridian, so one that tries
   * gets clamped flat against the map edge. A couple of clamped vertices is
   * legitimate (Russia really does reach 180 degrees); a squashed blob shows up
   * as many.
   */
  it('does not squash territories against the antimeridian', () => {
    for (const c of allCivilizations) {
      for (const { rings, where } of keyframesOf(c)) {
        for (const ring of rings) {
          const clamped = ring.filter(([lon]) => Math.abs(lon) >= 179.8).length;
          expect(clamped, `${where} is squashed at the antimeridian`)
            .toBeLessThanOrEqual(2);
        }
      }
    }
  });

  it('assigns a real motif to every civilization', () => {
    for (const c of allCivilizations) {
      const motif = EMBLEM_MAP[c.id];
      expect(motif, `no motif for ${c.id}`).toBeDefined();
      expect(motif in MOTIFS, `unknown motif "${motif}" for ${c.id}`).toBe(true);
    }
  });

  it('gives every civilization a distinct colour within its region', () => {
    const byRegion = new Map<string, string[]>();
    const counts = new Map<string, number>();
    for (const c of allCivilizations) {
      const n = counts.get(c.region) ?? 0;
      counts.set(c.region, n + 1);
      const list = byRegion.get(c.region) ?? [];
      list.push(civColor(c.region, n));
      byRegion.set(c.region, list);
    }
    for (const [region, colors] of byRegion) {
      expect(new Set(colors).size, `${region} has duplicate colours`).toBe(colors.length);
    }
  });

  it('has contiguous eras spanning the timeline', () => {
    expect(eras[0].start).toBe(TIMELINE.start);
    expect(eras[eras.length - 1].end).toBe(TIMELINE.end);
    for (let i = 1; i < eras.length; i++) {
      expect(eras[i].start).toBe(eras[i - 1].end);
    }
  });

  /**
   * REGRESSION: overseas empires were drawn as their homeland alone. The British
   * Empire covered a third of a percent of the world's land at a date when its
   * own summary says a quarter.
   */
  it.each([
    ['britain-empire', 1920, 20, 28],   // historically about 24%
    ['spain-empire', 1790, 8, 15],      // about 9-13%, depending on the claims counted
    ['portugal-empire', 1800, 4, 9],    // about 7%
    ['russia', 1900, 13, 19],           // about 15%
  ])('draws %s in %i at a believable size', (id, year, least, most) => {
    const { byId } = prepare(validateDataset(JSON.parse(JSON.stringify(bakeDataset()))));
    const EARTH_RADIUS_KM = 6371;
    const LAND_KM2 = 149e6;
    const km2 = shapesAt(byId.get(id)!, year)
      .reduce((sum, s) => sum + geoArea(toGeometry(s.rings)) * EARTH_RADIUS_KM ** 2, 0);
    const share = (100 * km2) / LAND_KM2;
    expect(share).toBeGreaterThan(least);
    expect(share).toBeLessThan(most);
  });

  /** Commons credits arrive as HTML; the page would show leftovers literally. */
  it('credits images in plain text', () => {
    for (const c of bakeDataset().civilizations) {
      const { credit } = c.media;
      if (credit) expect(`${credit.artist} ${credit.licenseName}`, c.id).not.toMatch(/&\w+;|<\w/);
    }
  });
});
