import { describe, it, expect } from 'vitest';
import { geoArea } from 'd3-geo';
import {
  GREAT_POWERS, GREAT_POWER_AREA, INFLUENTIAL, LARGE_BUT_MINOR, MAJOR, MAJOR_TODAY,
} from '../data/major';
import { TIMELINE, bakeDataset } from '../scripts/bake';
import { EventIndex, eventsOfMajor } from '../src/core/eventState';
import { prepare, validateDataset } from '../src/data/loader';
import { resolveAt, toGeometry } from '../src/geo/territory';
import type { MappedCivilization } from '../src/core/lifecycle';

const { dataset, byId, livingIndex } = prepare(validateDataset(bakeDataset()));
const EARTH_RADIUS_KM = 6371;

/** The most land a civilization ever held, in million km², as drawn on the map. */
function greatestExtent(civ: MappedCivilization): number {
  let most = 0;
  const step = Math.max(5, (civ.end - civ.start) / 40);
  for (let year = civ.start + 1; year < civ.end; year += step) {
    const area = (resolveAt(civ, year)?.shapes ?? [])
      .reduce((sum, s) => sum + geoArea(toGeometry(s.rings)), 0);
    most = Math.max(most, (area * EARTH_RADIUS_KM ** 2) / 1e6);
  }
  return most;
}

describe('who counts as major', () => {
  it('names only civilizations that exist', () => {
    expect([...MAJOR, ...Object.keys(LARGE_BUT_MINOR)].filter((id) => !byId.has(id))).toEqual([]);
  });

  it('includes everyone who ever held a great power\'s worth of land, and nobody by mistake', () => {
    const large = [...byId.values()].filter((c) => greatestExtent(c) >= GREAT_POWER_AREA)
      .map((c) => c.id);
    expect(large.filter((id) => !MAJOR.has(id) && !(id in LARGE_BUT_MINOR))).toEqual([]);
    expect(GREAT_POWERS.filter((id) => !large.includes(id))).toEqual([]);
  });

  it('counts for today only those still on the map', () => {
    for (const id of [...MAJOR_TODAY.population, ...MAJOR_TODAY.land]) {
      expect(byId.get(id)?.end, id).toBe(TIMELINE.end);
    }
  });

  it('gives a reason for every choice that is not measured, and only for those', () => {
    for (const [id, why] of Object.entries(INFLUENTIAL)) expect(why.length, id).toBeGreaterThan(10);
    const measured = [...GREAT_POWERS, ...MAJOR_TODAY.population, ...MAJOR_TODAY.land];
    expect(measured.filter((id) => id in INFLUENTIAL)).toEqual([]);
  });

  it('is baked into the dataset', () => {
    expect(dataset.civilizations.filter((c) => c.major).map((c) => c.id).sort())
      .toEqual([...MAJOR].sort());
  });

  it('leaves something to see at any time, and always thins out a crowd', () => {
    for (let year = -3000; year <= TIMELINE.end; year += 25) {
      const all = livingIndex.at(year);
      const major = all.filter((c) => c.major).length;
      expect(major, `in ${year}`).toBeGreaterThanOrEqual(4);
      if (all.length >= 40) expect(major / all.length, `in ${year}`).toBeLessThan(0.6);
    }
  });
});

describe('eventsOfMajor', () => {
  const isMajor = (id: string) => byId.get(id)?.major === true;
  const kept = eventsOfMajor(dataset.events, isMajor);

  it('keeps an event if any side was major, and drops it if none was', () => {
    const ids = kept.map((e) => e.id);
    expect(ids).toContain('fall-constantinople'); // both
    expect(ids).toContain('tarnovo-falls');       // Ottomans against Bulgaria
    expect(ids).toContain('songhai-falls');       // Morocco against Songhai
    expect(ids).not.toContain('war-of-the-pacific'); // Chile against Peru
  });

  /** Otherwise it would hang about for decades after its last year, unexplained. */
  it('keeps every event that brought a major civilization down', () => {
    const index = new EventIndex(kept);
    for (const civ of byId.values()) {
      const exit = civ.major && civ.lifecycle.exit;
      if (!exit) continue;
      expect(index.all.map((e) => e.id), civ.id).toContain(exit.eventId);
    }
  });
});
