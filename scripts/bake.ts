/**
 * Turns the authored sources into the dataset the browser loads.
 *
 * Shared by scripts/build-data.ts, which writes the result to disk, and by the
 * tests, so what is tested is exactly what ships.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { allCivilizations, eras, events } from '../data/index';
import { quantizeRing } from '../data/geometry';
import { trackPace } from '../src/core/clock';
import { SECONDS_PER_PASS, TimeScale } from '../src/core/timescale';
import { civColor } from '../src/render/palette';
import { SCHEMA_VERSION, type Civilization, type Dataset, type Keyframe, type Media } from '../src/data/schema';

const ROOT = process.cwd();
const PINNED = join(ROOT, 'data', 'media.pinned.json');

export const TIMELINE = { start: -3500, end: 2025 };

export interface PinnedEntry {
  civId: string;
  title: string;
  license: string;
  licenseName: string;
  artist: string;
  sourceUrl: string;
}

export function loadPinned(): Map<string, PinnedEntry> {
  if (!existsSync(PINNED)) return new Map();
  const raw = JSON.parse(readFileSync(PINNED, 'utf8')) as PinnedEntry[];
  return new Map(raw.map((e) => [e.civId, e]));
}

/** Whether a civilization's photograph has actually been downloaded. */
export function hasPhoto(civId: string): boolean {
  return existsSync(join(ROOT, 'public', 'media', `${civId}.webp`));
}

/**
 * Resolve imagery for a civilization: a pinned public-domain photo if one was
 * vetted, otherwise the original SVG emblem drawn for this project.
 */
function resolveMedia(civId: string, pinned: Map<string, PinnedEntry>): Media {
  const entry = pinned.get(civId);
  // Pinned is a statement of INTENT; the file may not have been downloaded
  // (rate limits, a licence that changed, a deleted Commons file). Only claim a
  // photo that is actually on disk, otherwise fall through to the emblem --
  // a dataset that references a missing image renders a blank badge.
  if (entry && hasPhoto(civId)) {
    return {
      kind: 'photo',
      src: `media/${civId}.webp`,
      credit: {
        title: entry.title,
        license: entry.license,
        licenseName: entry.licenseName,
        artist: entry.artist,
        sourceUrl: entry.sourceUrl,
      },
    };
  }
  return { kind: 'emblem', src: `media/emblems/${civId}.svg` };
}

/** Round to ~1 km, which roughly halves the file and is invisible at map scale. */
const quantize = (frames: Keyframe[]): Keyframe[] =>
  frames.map((kf) => ({ year: kf.year, rings: kf.rings.map((r) => quantizeRing(r, 2)) }));

const scale = new TimeScale();
const pace = trackPace(scale, SECONDS_PER_PASS);

/** How many years go by in `seconds` of normal playback starting at `year`. */
const yearsOnScreen = (year: number, seconds: number): number =>
  Math.round(pace(year, seconds) - year);

export function bakeDataset(): Dataset {
  const pinned = loadPinned();

  // Colour index runs per region, so each region's hue family fans out evenly.
  const regionCounts = new Map<string, number>();

  const civilizations: Civilization[] = allCivilizations.map((src) => {
    const n = regionCounts.get(src.region) ?? 0;
    regionCounts.set(src.region, n + 1);

    return {
      id: src.id,
      name: src.name,
      region: src.region,
      start: src.start,
      end: src.end,
      color: civColor(src.region, n),
      media: resolveMedia(src.id, pinned),
      summary: src.summary,
      territory: quantize(src.territory),
      ...(src.holdings && {
        holdings: src.holdings.map((h) => ({ ...h, territory: quantize(h.territory) })),
      }),
      ...(src.maritime && { maritime: true }),
    };
  });

  return {
    version: SCHEMA_VERSION,
    timeline: TIMELINE,
    eras,
    civilizations,
    events: events.map(({ seconds, ...event }) => ({
      ...event, visualDuration: yearsOnScreen(event.year, seconds),
    })),
  };
}
