/**
 * Loads, validates and indexes the baked dataset.
 *
 * Validation runs at load rather than being trusted from the build, because the
 * JSON is a static asset that can be edited or served stale. A malformed
 * dataset should fail loudly with a precise message, not render a blank map.
 */
import {
  SCHEMA_VERSION, type Civilization, type Dataset, type CivEvent, type Region,
  REGIONS, EVENT_TYPES,
} from './schema';
import { deriveLifecycle, type MappedCivilization } from '../core/lifecycle';

export class DatasetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatasetError';
  }
}

type Span = readonly [from: number, to: number];

/**
 * Fast lookup of which civilizations cover a given year.
 *
 * Naively filtering every civilization every frame is not expensive, but the
 * result is also needed for hit-testing and the legend, so we bucket by century
 * once at load. Lookup then touches only the handful of civilizations that can
 * possibly be on screen.
 *
 * `spanOf` picks the dates to index by: the true lifespan by default, or the
 * longer stretch during which the civilization is still being drawn.
 */
export class ActiveIndex {
  private readonly buckets = new Map<number, MappedCivilization[]>();

  constructor(
    civs: MappedCivilization[],
    private readonly spanOf: (civ: MappedCivilization) => Span = (c) => [c.start, c.end],
    private readonly bucketSize = 100,
  ) {
    for (const civ of civs) {
      const [from, to] = spanOf(civ);
      for (let b = Math.floor(from / bucketSize); b <= Math.floor(to / bucketSize); b++) {
        const list = this.buckets.get(b);
        if (list) list.push(civ);
        else this.buckets.set(b, [civ]);
      }
    }
  }

  /** Civilizations whose span covers `year`, in dataset order. */
  at(year: number): MappedCivilization[] {
    const bucket = this.buckets.get(Math.floor(year / this.bucketSize)) ?? [];
    return bucket.filter((c) => {
      const [from, to] = this.spanOf(c);
      return year >= from && year <= to;
    });
  }
}

export interface LoadedData {
  dataset: Dataset;
  byId: Map<string, MappedCivilization>;
  /** Who is alive, by true dates. Feeds the legend. */
  livingIndex: ActiveIndex;
  /** Who is drawn, including the just-fallen. Feeds the map. */
  visibleIndex: ActiveIndex;
}

/** Fetch and validate the dataset from a URL. */
export async function loadDataset(url: string): Promise<LoadedData> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new DatasetError(`Could not load dataset (${res.status} ${res.statusText}) from ${url}`);
  }
  const raw: unknown = await res.json();
  return prepare(validateDataset(raw));
}

/** Build lookup structures for a validated dataset. */
export function prepare(dataset: Dataset): LoadedData {
  const civs: MappedCivilization[] = dataset.civilizations.map((c) => ({
    ...c, lifecycle: deriveLifecycle(c, dataset.events, dataset.timeline),
  }));
  return {
    dataset,
    byId: new Map(civs.map((c) => [c.id, c])),
    livingIndex: new ActiveIndex(civs),
    visibleIndex: new ActiveIndex(civs, (c) => [c.lifecycle.visibleFrom, c.lifecycle.visibleTo]),
  };
}

function fail(path: string, message: string): never {
  throw new DatasetError(`${path}: ${message}`);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Structural + semantic validation.
 *
 * The semantic checks (chronology, resolvable references, coordinate ranges)
 * matter more than the structural ones: an unresolvable actor id or an event
 * outside its civilization's lifespan is an authoring mistake that renders as
 * a silently missing animation, which is very hard to spot by eye across well
 * over a hundred civilizations.
 */
export function validateDataset(raw: unknown): Dataset {
  if (!isObject(raw)) fail('dataset', 'expected an object');

  if (raw.version !== SCHEMA_VERSION) {
    fail('dataset.version', `expected ${SCHEMA_VERSION}, got ${String(raw.version)}`);
  }

  if (!isObject(raw.timeline)) fail('dataset.timeline', 'expected an object');
  const { start, end } = raw.timeline as Record<string, unknown>;
  if (typeof start !== 'number' || typeof end !== 'number') {
    fail('dataset.timeline', 'start and end must be numbers');
  }
  if (end <= start) fail('dataset.timeline', `end (${end}) must exceed start (${start})`);

  if (!Array.isArray(raw.civilizations)) fail('dataset.civilizations', 'expected an array');
  if (!Array.isArray(raw.events)) fail('dataset.events', 'expected an array');
  if (!Array.isArray(raw.eras)) fail('dataset.eras', 'expected an array');

  const seen = new Set<string>();
  const civs = raw.civilizations.map((c, i) => validateCiv(c, `civilizations[${i}]`, seen, start, end));
  const ids = new Set(civs.map((c) => c.id));
  const events = raw.events.map((e, i) => validateEvent(e, `events[${i}]`, ids, civs, end));

  return {
    version: SCHEMA_VERSION,
    timeline: { start, end },
    eras: raw.eras as Dataset['eras'],
    civilizations: civs,
    events,
  };
}

function validateCiv(
  raw: unknown, path: string, seen: Set<string>, tlStart: number, tlEnd: number,
): Civilization {
  if (!isObject(raw)) fail(path, 'expected an object');
  const {
    id, name, region, start, end, color, media, summary, territory, seat, holdings, major,
  } = raw;

  if (typeof id !== 'string' || id.length === 0) fail(path, 'id must be a non-empty string');
  if (seen.has(id)) fail(path, `duplicate civilization id "${id}"`);
  seen.add(id);

  if (typeof name !== 'string' || name.length === 0) fail(`${path}.name`, 'must be a non-empty string');
  if (!REGIONS.includes(region as Region)) fail(`${path}.region`, `unknown region "${String(region)}"`);
  if (typeof start !== 'number' || typeof end !== 'number') fail(`${path}`, 'start/end must be numbers');
  if (end <= start) fail(`${path}`, `end (${end}) must be after start (${start})`);
  if (start < tlStart || end > tlEnd) {
    fail(`${path}`, `lifespan ${start}..${end} falls outside the timeline ${tlStart}..${tlEnd}`);
  }
  if (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color)) {
    fail(`${path}.color`, `expected #rrggbb, got "${String(color)}"`);
  }
  if (typeof summary !== 'string' || summary.length === 0) fail(`${path}.summary`, 'must be non-empty');
  if (major !== undefined && typeof major !== 'boolean') fail(`${path}.major`, 'must be a boolean');

  if (!isObject(media)) fail(`${path}.media`, 'expected an object');
  if (media.kind !== 'photo' && media.kind !== 'emblem') {
    fail(`${path}.media.kind`, `expected "photo" or "emblem", got "${String(media.kind)}"`);
  }
  if (typeof media.src !== 'string' || media.src.length === 0) {
    fail(`${path}.media.src`, 'must be a non-empty string');
  }

  validateTerritory(territory, `${path}.territory`);
  if (seat !== undefined) validatePoint(seat, `${path}.seat`);

  if (holdings !== undefined) {
    if (!Array.isArray(holdings)) fail(`${path}.holdings`, 'expected an array');
    holdings.forEach((h: unknown, i) => {
      const hp = `${path}.holdings[${i}]`;
      if (!isObject(h)) fail(hp, 'expected an object');
      if (typeof h.name !== 'string' || h.name.length === 0) fail(`${hp}.name`, 'must be a non-empty string');
      if (typeof h.start !== 'number' || typeof h.end !== 'number' || h.end <= h.start) {
        fail(hp, `"${h.name}" needs a start and a later end`);
      }
      // Outside its owner's lifespan a holding is simply never drawn.
      if (h.start < start || h.end > end) {
        fail(hp, `"${h.name}" ${h.start}..${h.end} falls outside its owner's lifespan ${start}..${end}`);
      }
      validateTerritory(h.territory, `${hp}.territory`);
    });
  }

  return raw as unknown as Civilization;
}

function validatePoint(pt: unknown, path: string): void {
  if (!Array.isArray(pt) || pt.length !== 2) fail(path, 'expected [lon, lat]');
  const [lon, lat] = pt as [unknown, unknown];
  if (typeof lon !== 'number' || lon < -180 || lon > 180) fail(path, `longitude out of range: ${String(lon)}`);
  if (typeof lat !== 'number' || lat < -90 || lat > 90) fail(path, `latitude out of range: ${String(lat)}`);
}

/** Keyframes in order, made of rings in range. */
function validateTerritory(territory: unknown, path: string): void {
  if (!Array.isArray(territory) || territory.length === 0) {
    fail(path, 'must have at least one keyframe');
  }

  let prevYear = -Infinity;
  territory.forEach((kf, i) => {
    const kp = `${path}[${i}]`;
    if (!isObject(kf)) fail(kp, 'expected an object');
    if (typeof kf.year !== 'number') fail(`${kp}.year`, 'must be a number');
    if (kf.year <= prevYear) fail(`${kp}.year`, `keyframes must ascend (${kf.year} follows ${prevYear})`);
    prevYear = kf.year;
    if (!Array.isArray(kf.rings) || kf.rings.length === 0) fail(`${kp}.rings`, 'must be a non-empty array');

    kf.rings.forEach((ring: unknown, r: number) => {
      if (!Array.isArray(ring) || ring.length < 3) {
        fail(`${kp}.rings[${r}]`, 'a ring needs at least 3 points');
      }
      ring.forEach((pt: unknown, j: number) => validatePoint(pt, `${kp}.rings[${r}][${j}]`));
    });
  });
}

function validateEvent(
  raw: unknown, path: string, ids: Set<string>, civs: Civilization[], tlEnd: number,
): CivEvent {
  if (!isObject(raw)) fail(path, 'expected an object');
  const { id, year, type, visualDuration, actors, label, to } = raw;

  if (typeof id !== 'string' || id.length === 0) fail(`${path}.id`, 'must be a non-empty string');
  if (typeof year !== 'number') fail(`${path}.year`, 'must be a number');
  if (!EVENT_TYPES.includes(type as CivEvent['type'])) {
    fail(`${path}.type`, `unknown event type "${String(type)}"`);
  }
  if (typeof visualDuration !== 'number' || visualDuration <= 0) {
    fail(`${path}.visualDuration`, 'must be a positive number');
  }
  if (year + visualDuration > tlEnd) {
    fail(`${path}.visualDuration`, `animation runs past the end of the timeline (${tlEnd})`);
  }
  if (typeof label !== 'string' || label.length === 0) fail(`${path}.label`, 'must be non-empty');
  if (!Array.isArray(actors) || actors.length === 0) fail(`${path}.actors`, 'needs at least one actor');

  for (const actor of actors) {
    if (typeof actor !== 'string' || !ids.has(actor)) {
      fail(`${path}.actors`, `unknown civilization id "${String(actor)}"`);
    }
    // An event whose actor is not alive at that moment renders as nothing at
    // all, so treat it as an authoring error rather than letting it vanish.
    const civ = civs.find((c) => c.id === actor)!;
    if (year < civ.start || year > civ.end) {
      fail(`${path}`, `year ${year} falls outside "${actor}" lifespan ${civ.start}..${civ.end}`);
    }
  }

  // These draw a line between two places, so without a second one they are blank.
  const travels = type === 'war' || type === 'conquest' || type === 'migration';
  if (travels && actors.length < 2 && to === undefined) {
    fail(path, `a ${type} needs a destination: a second actor or an explicit "to"`);
  }

  return raw as unknown as CivEvent;
}
